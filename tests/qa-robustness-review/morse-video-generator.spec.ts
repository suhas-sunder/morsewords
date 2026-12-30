import { expect, test, type Page, type TestInfo } from "@playwright/test";
import fs from "node:fs";

import { ROUTES, absoluteUrl } from "../../app/client/data/routes";
import { VIDEO_GENERATOR_PREFERENCES_KEY } from "../../app/client/components/morse-code-video-generator/videoGeneratorPreferences";
import { textToMorse } from "../../app/client/components/shared/morseUtils";
import {
  buildMorseVideoSceneSnapshot,
  buildMorseVideoTimelineFromMorse,
  getMorseVideoFrameSize,
} from "../../app/client/components/shared/video/morseVideoRenderer";
import { DEFAULT_MORSE_VIDEO_SETTINGS } from "../../app/client/components/shared/video/morseVideoTypes";
import {
  blockExternalNetwork,
  collectConsoleErrors,
  sitemapLocs,
  waitForRouteReady,
} from "./helpers";

const CANONICAL_PATH = ROUTES.videoGenerator;
const ALIAS_PATH = ROUTES.textToMorseVideoAlias;
const CANONICAL_URL = absoluteUrl(CANONICAL_PATH);
const RAW_SECRET_TEXT = "Private Video Draft Source";

async function openVideoGenerator(page: Page, format: "webm" | "mp4" | "default" = "webm") {
  await blockExternalNetwork(page);
  await page.goto(CANONICAL_PATH, { waitUntil: "domcontentloaded" });
  await waitForRouteReady(page);
  await expect(
    page.locator("[data-mw-video-generator-ready='true']"),
  ).toBeVisible();
  if (format !== "default") {
    const option = page.getByLabel("Video format").locator(`option[value="${format}"]`);
    if (!(await option.evaluate(el => (el as HTMLOptionElement).disabled))) await page.getByLabel("Video format").selectOption(format);
  }
}

// Real deterministic browser encoder with recorder/canvas capture explicitly absent.
// Track actual native configuration and Blob payloads; do not substitute fake media.
async function installNativeVideoProbe(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "MediaRecorder", { configurable: true, value: undefined });
    Object.defineProperty(HTMLCanvasElement.prototype, "captureStream", { configurable: true, value: undefined });
    const configurations: VideoEncoderConfig[] = [];
    Object.defineProperty(window, "__morseNativeVideoConfigurations", { configurable: true, value: configurations });
    if (typeof VideoEncoder !== "undefined") {
      const configure = VideoEncoder.prototype.configure;
      VideoEncoder.prototype.configure = function(config) {
        configurations.push({ ...config });
        return configure.call(this, config);
      };
    }
    const original = URL.createObjectURL.bind(URL);
    const captures: Blob[] = [];
    URL.createObjectURL = (object: Blob | MediaSource) => {
      if (object instanceof Blob && object.type.startsWith("video/")) captures.push(object);
      return original(object);
    };
    Object.defineProperty(window, "__morseNativeVideoBlobs", { configurable: true, value: captures });
  });
}

async function readNativeVideoConfigurations(page: Page) {
  return page.evaluate(() => (window as typeof window & { __morseNativeVideoConfigurations?: VideoEncoderConfig[] }).__morseNativeVideoConfigurations ?? []);
}

function expectContainer(bytes: Buffer, format: "webm" | "mp4") {
  expect(bytes.length).toBeGreaterThan(100);
  if (format === "webm") expect(bytes.subarray(0,4).toString("hex")).toBe("1a45dfa3");
  else expect(bytes.subarray(4,8).toString("ascii")).toBe("ftyp");
}

async function installFastVideoRecorder(
  page: Page,
  options: { mismatchedMp4?: boolean; mp4?: boolean; startAfterFrame?: boolean } = {},
) {
  await page.addInitScript(({ mismatchedMp4, supportsMp4, startAfterFrame }) => {
    // This harness intentionally exercises the legacy recorder.
    Object.defineProperty(window, "VideoEncoder", { configurable: true, value: undefined });
    Object.defineProperty(window, "__morseVideoRecorderMimeTypes", {
      configurable: true,
      value: [] as string[],
      writable: true,
    });
    Object.defineProperty(window, "__morseVideoCaptureSizes", {
      configurable: true,
      value: [] as Array<{ height: number; width: number }>,
      writable: true,
    });
    Object.defineProperty(window, "__morseVideoRecorderOptions", {
      configurable: true,
      value: [] as MediaRecorderOptions[],
      writable: true,
    });
    Object.defineProperty(window, "__morseVideoCleanupCounts", {
      configurable: true,
      value: { recorderStops: 0, trackStops: 0 },
      writable: true,
    });

    let pendingStart: (() => void) | undefined;
    class FakeMediaStreamTrack {
      readonly kind: "audio" | "video";
      private stopped = false;

      constructor(kind: "audio" | "video") {
        this.kind = kind;
      }

      requestFrame() {
        const start = pendingStart;
        pendingStart = undefined;
        start?.();
      }

      stop() {
        if (this.stopped) return;
        this.stopped = true;
        (
          window as typeof window & {
            __morseVideoCleanupCounts: {
              recorderStops: number;
              trackStops: number;
            };
          }
        ).__morseVideoCleanupCounts.trackStops += 1;
      }
    }

    class FakeMediaStream {
      private readonly tracks: FakeMediaStreamTrack[];

      constructor(tracks: FakeMediaStreamTrack[] = []) {
        this.tracks = [...tracks];
      }

      getTracks() {
        return [...this.tracks];
      }

      getVideoTracks() {
        return this.tracks.filter((track) => track.kind === "video");
      }

      getAudioTracks() {
        return this.tracks.filter((track) => track.kind === "audio");
      }
    }

    Object.defineProperty(window, "MediaStream", {
      configurable: true,
      value: FakeMediaStream,
    });

    class FakeMediaRecorder {
      static isTypeSupported(type: string) {
        return (
          type.startsWith("video/webm") ||
          (supportsMp4 && type.startsWith("video/mp4"))
        );
      }

      state = "inactive";
      ondataavailable: ((event: BlobEvent) => void) | null = null;
      onstart: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onstop: (() => void) | null = null;
      readonly mimeType: string;

      constructor(_stream: MediaStream, options?: MediaRecorderOptions) {
        this.mimeType = options?.mimeType || "video/webm";
        (
          window as typeof window & { __morseVideoRecorderMimeTypes: string[] }
        ).__morseVideoRecorderMimeTypes.push(this.mimeType);
        (
          window as typeof window & {
            __morseVideoRecorderOptions: MediaRecorderOptions[];
          }
        ).__morseVideoRecorderOptions.push({ ...(options ?? {}) });
      }

      start() {
        this.state = "recording";
        const announceStart = () => window.setTimeout(() => this.onstart?.(), 0);
        if (startAfterFrame) pendingStart = announceStart;
        else announceStart();
      }

      stop() {
        if (this.state === "inactive") return;
        this.state = "inactive";
        (
          window as typeof window & {
            __morseVideoCleanupCounts: {
              recorderStops: number;
              trackStops: number;
            };
          }
        ).__morseVideoCleanupCounts.recorderStops += 1;
        const outputIsMp4 =
          this.mimeType.startsWith("video/mp4") && !mismatchedMp4;
        const blob = new Blob(
          [
            outputIsMp4
              ? "MP4-MORSE-VIDEO"
              : "WEBM-MORSE-VIDEO",
          ],
          {
            type: outputIsMp4 ? this.mimeType : "video/webm",
          },
        );
        window.setTimeout(() => {
          this.ondataavailable?.({ data: blob } as BlobEvent);
          this.onstop?.();
        }, 0);
      }
    }

    Object.defineProperty(window, "MediaRecorder", {
      configurable: true,
      value: FakeMediaRecorder,
    });
    HTMLCanvasElement.prototype.captureStream = function captureStream() {
      (
        window as typeof window & {
          __morseVideoCaptureSizes: Array<{ height: number; width: number }>;
        }
      ).__morseVideoCaptureSizes.push({
        height: this.height,
        width: this.width,
      });
      return new MediaStream([
        new FakeMediaStreamTrack("video") as unknown as MediaStreamTrack,
      ]);
    };
  }, {
    mismatchedMp4: Boolean(options.mismatchedMp4),
    supportsMp4: Boolean(options.mp4),
    startAfterFrame: Boolean(options.startAfterFrame),
  });
}

async function installUnsupportedVideoRecorder(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "VideoEncoder", { configurable: true, value: undefined });
    Object.defineProperty(window, "AudioEncoder", { configurable: true, value: undefined });
    Object.defineProperty(window, "MediaRecorder", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(HTMLCanvasElement.prototype, "captureStream", {
      configurable: true,
      value: undefined,
    });
  });
}

async function installPreviewAudioProbe(page: Page) {
  await page.addInitScript(() => {
    const events: string[] = [];
    Object.defineProperty(window, "__morsePreviewAudioEvents", {
      configurable: true,
      value: events,
    });

    function fakeAudioParam() {
      return {
        value: 0,
        cancelScheduledValues: () => undefined,
        exponentialRampToValueAtTime: () => undefined,
        linearRampToValueAtTime: () => undefined,
        setTargetAtTime: () => undefined,
        setValueAtTime: () => undefined,
      };
    }

    class FakeAudioNode {
      connect() {
        return this;
      }

      disconnect() {
        events.push("node-disconnect");
      }

      addEventListener() {
        return undefined;
      }
    }

    class FakeOscillatorNode extends FakeAudioNode {
      frequency = fakeAudioParam();
      type: OscillatorType = "sine";
      onended: ((event: Event) => void) | null = null;

      start() {
        events.push("oscillator-start");
      }

      stop() {
        events.push("oscillator-stop");
      }
    }

    class FakeAudioContext {
      currentTime = 0;
      destination = new FakeAudioNode();
      sampleRate = 44100;
      state: AudioContextState = "running";

      createGain() {
        return Object.assign(new FakeAudioNode(), { gain: fakeAudioParam() });
      }

      createOscillator() {
        return new FakeOscillatorNode();
      }

      createMediaStreamDestination() {
        return Object.assign(new FakeAudioNode(), { stream: new MediaStream() });
      }

      resume() {
        events.push("resume");
        return Promise.resolve();
      }

      close() {
        return Promise.resolve();
      }
    }

    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: FakeAudioContext,
    });
    Object.defineProperty(window, "webkitAudioContext", {
      configurable: true,
      value: FakeAudioContext,
    });
  });
}

async function readPreviewAudioEvents(page: Page) {
  return page.evaluate(
    () => (window as typeof window & { __morsePreviewAudioEvents?: string[] })
      .__morsePreviewAudioEvents ?? [],
  );
}

async function readRecordedVideoMimeTypes(page: Page) {
  return page.evaluate(
    () =>
      (window as typeof window & { __morseVideoRecorderMimeTypes?: string[] })
        .__morseVideoRecorderMimeTypes ?? [],
  );
}

async function readCapturedVideoSizes(page: Page) {
  return page.evaluate(
    () =>
      (
        window as typeof window & {
          __morseVideoCaptureSizes?: Array<{ height: number; width: number }>;
        }
      ).__morseVideoCaptureSizes ?? [],
  );
}

async function readRecordedVideoOptions(page: Page) {
  return page.evaluate(
    () =>
      (
        window as typeof window & {
          __morseVideoRecorderOptions?: MediaRecorderOptions[];
        }
      ).__morseVideoRecorderOptions ?? [],
  );
}

async function downloadVideoFile(
  page: Page,
  testInfo: TestInfo,
  buttonName: string | RegExp = "Download WebM",
) {
  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.getByRole("button", { name: buttonName }).click();
  const download = await downloadPromise;
  const filePath = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(filePath);
  return {
    filename: download.suggestedFilename(),
    bytes: fs.readFileSync(filePath),
  };
}

async function expectVideoPreviewUsesModuleWidth(page: Page) {
  const previewBox = await page.getByTestId("morse-video-preview").boundingBox();
  const frameBox = await page
    .getByTestId("morse-video-preview-frame")
    .boundingBox();
  const timelineBox = await page
    .getByTestId("morse-video-preview-timeline")
    .boundingBox();
  expect(previewBox).not.toBeNull();
  expect(frameBox).not.toBeNull();
  expect(timelineBox).not.toBeNull();
  expect(frameBox!.width).toBeGreaterThan(previewBox!.width * 0.96);
  expect(timelineBox!.width).toBeGreaterThan(previewBox!.width * 0.96);
}

async function expectNoRawInputInStorage(page: Page, rawText: string) {
  const storageSnapshot = await page.evaluate(() =>
    [
      ...Object.keys(localStorage).map(
        (key) => `${key}:${localStorage.getItem(key)}`,
      ),
      ...Object.keys(sessionStorage).map(
        (key) => `${key}:${sessionStorage.getItem(key)}`,
      ),
    ].join("\n"),
  );
  expect(storageSnapshot).not.toContain(rawText);
}

async function decodeMostRecentNativeVideoFrame(page: Page) {
  return page.evaluate(async () => {
    const blobs = (
      window as typeof window & { __morseNativeVideoBlobs?: Blob[] }
    ).__morseNativeVideoBlobs;
    const blob = blobs?.at(-1);
    if (!blob) return null;

    const url = URL.createObjectURL(blob);
    try {
      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      video.src = url;
      await new Promise<void>((resolve, reject) => {
        video.addEventListener("loadeddata", () => resolve(), { once: true });
        video.addEventListener(
          "error",
          () => reject(new Error("The recorded video could not be decoded.")),
          { once: true },
        );
      });
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas decode context is unavailable.");
      context.drawImage(video, 0, 0);
      const sample = (x: number, y: number) =>
        Array.from(context.getImageData(x, y, 1, 1).data);
      const brandingPixels = context.getImageData(
        0,
        Math.max(0, video.videoHeight - 120),
        Math.min(420, video.videoWidth),
        Math.min(120, video.videoHeight),
      ).data;
      let nonBackgroundBrandingPixelCount = 0;
      for (let index = 0; index < brandingPixels.length; index += 4) {
        const [red, green, blue] = brandingPixels.slice(index, index + 3);
        if (red < 220 || green < 220 || blue < 220) {
          nonBackgroundBrandingPixelCount += 1;
        }
      }
      return {
        containsRequestedFilename: (await blob.text()).includes(
          "native-morse-video",
        ),
        corners: [
          sample(4, 4),
          sample(video.videoWidth - 5, 4),
          sample(4, video.videoHeight - 5),
          sample(video.videoWidth - 5, video.videoHeight - 5),
        ],
        height: video.videoHeight,
        nonBackgroundBrandingPixelCount,
        width: video.videoWidth,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  });
}

async function readProtectedPreviewGeometry(page: Page) {
  return page.evaluate(() => {
    const readBox = (testId: string) => {
      const element = document.querySelector(`[data-testid="${testId}"]`);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return {
        font: style.font,
        height: rect.height,
        width: rect.width,
        x: rect.x,
        y: rect.y,
      };
    };
    const frame = readBox("morse-video-preview-frame");
    if (!frame) throw new Error("Protected preview frame is not present.");
    const relative = (box: ReturnType<typeof readBox>) =>
      box
        ? {
            centerX: (box.x - frame.x + box.width / 2) / frame.width,
            centerY: (box.y - frame.y + box.height / 2) / frame.height,
            height: box.height / frame.height,
            width: box.width / frame.width,
            x: (box.x - frame.x) / frame.width,
            y: (box.y - frame.y) / frame.height,
          }
        : null;
    const textLayers = document.querySelector(
      '[data-testid="morse-video-preview-text-layers"]',
    );
    return {
      activeCharacter: textLayers?.getAttribute("data-active-character") ?? "",
      activeMorse: textLayers?.getAttribute("data-active-morse") ?? "",
      activeMorseCharacter: relative(
        readBox("morse-video-preview-active-morse-character"),
      ),
      activeMorseWord: relative(
        readBox("morse-video-preview-active-morse-word"),
      ),
      activeTextCharacter: relative(
        readBox("morse-video-preview-active-text-character"),
      ),
      activeTextWord: relative(
        readBox("morse-video-preview-active-text-word"),
      ),
      frame: { height: frame.height, width: frame.width },
      lightbulb: relative(readBox("morse-video-preview-lightbulb")),
      morse: relative(readBox("morse-video-preview-morse-overlay")),
      text: relative(readBox("morse-video-preview-text-overlay")),
    };
  });
}

async function seekProtectedPreviewTo(page: Page, elapsedMs: number) {
  const timeline = page.getByLabel("Video preview timeline");
  if (elapsedMs <= 1) {
    await timeline.focus();
    await timeline.press("Home");
    await expect(timeline).toHaveAttribute("aria-valuenow", "0");
    return 0;
  }
  const durationMs = Number(await timeline.getAttribute("aria-valuemax"));
  const box = await timeline.boundingBox();
  expect(box).not.toBeNull();
  const progress = Math.max(0, Math.min(1, elapsedMs / Math.max(1, durationMs)));
  await timeline.click({
    position: {
      x: 16 + (box!.width - 32) * progress,
      y: box!.height / 2,
    },
  });
  await expect.poll(() => timeline.getAttribute("aria-valuenow")).not.toBe("0");
  return Number(await timeline.getAttribute("aria-valuenow"));
}

async function contrastAgainstRenderedBackground(
  page: Page,
  selector: string,
) {
  return page.locator(selector).first().evaluate((element) => {
    type Channels = { r: number; g: number; b: number; a: number };

    function parseColor(value: string): Channels | null {
      const rgb = value.match(/^rgba?\(([^)]+)\)$/);
      if (!rgb) return null;
      const parts = rgb[1].split(",").map((part) => Number.parseFloat(part));
      return {
        r: parts[0],
        g: parts[1],
        b: parts[2],
        a: parts.length > 3 ? parts[3] : 1,
      };
    }

    function blend(foreground: Channels, background: Channels): Channels {
      const alpha = foreground.a + background.a * (1 - foreground.a);
      if (alpha <= 0) return { r: 0, g: 0, b: 0, a: 0 };
      return {
        r:
          (foreground.r * foreground.a +
            background.r * background.a * (1 - foreground.a)) /
          alpha,
        g:
          (foreground.g * foreground.a +
            background.g * background.a * (1 - foreground.a)) /
          alpha,
        b:
          (foreground.b * foreground.a +
            background.b * background.a * (1 - foreground.a)) /
          alpha,
        a: alpha,
      };
    }

    function luminance(color: Channels) {
      const channels = [color.r, color.g, color.b].map((value) => {
        const channel = value / 255;
        return channel <= 0.03928
          ? channel / 12.92
          : Math.pow((channel + 0.055) / 1.055, 2.4);
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    }

    function contrast(first: Channels, second: Channels) {
      const light = Math.max(luminance(first), luminance(second));
      const dark = Math.min(luminance(first), luminance(second));
      return (light + 0.05) / (dark + 0.05);
    }

    const style = window.getComputedStyle(element);
    const foreground = parseColor(style.color);
    const elementBackground = parseColor(style.backgroundColor);
    let background = elementBackground;
    for (
      let current = element.parentElement;
      (!background || background.a < 0.98) && current;
      current = current.parentElement
    ) {
      const parentBackground = parseColor(
        window.getComputedStyle(current).backgroundColor,
      );
      if (parentBackground) {
        background = background
          ? blend(background, parentBackground)
          : parentBackground;
      }
    }
    if (!foreground || !background) return 0;
    return contrast(foreground, background);
  });
}

test.describe("Morse code video generator", () => {
  test("renders canonical metadata and core short-form video controls", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);

    await expect(page).toHaveTitle(
      "Morse Code Video Generator | Text to Morse Code Video | MorseWords",
    );
    await expect(page.locator("h1")).toHaveText("Morse Code Video Generator");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      CANONICAL_URL,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      CANONICAL_URL,
    );
    await expect(
      page.getByRole("button", { name: "Text to Morse video" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Morse code to video" }),
    ).toBeVisible();
    await expect(
      page.getByLabel("Message to turn into a Morse code video"),
    ).toBeVisible();
    await expect(page.getByTestId("morse-video-preview")).toBeVisible();
    await expectVideoPreviewUsesModuleWidth(page);
    await expect(page.getByTestId("morse-video-preview-morse-overlay")).toBeVisible();
    await expect(
      page.getByTestId("morse-video-preview-active-morse-word"),
    ).toBeVisible();
    await expect(page.getByTestId("morse-video-preview-active-token")).toHaveCount(0);
    const formatOptions = await page
      .getByLabel("Video format")
      .locator("option")
      .evaluateAll((options) =>
        options.map((element) => {
          const option = element as HTMLOptionElement;
          return {
            disabled: option.disabled,
            label: option.textContent ?? "",
            value: option.value,
          };
        }),
      );
    expect(formatOptions).toEqual([
      expect.objectContaining({ disabled: false, label: "WebM", value: "webm" }),
      expect.objectContaining({ value: "mp4" }),
    ]);
    expect(formatOptions[1].label).toMatch(formatOptions[1].disabled ? /MP4 export.*unavailable/ : /^MP4$/);
    expect(formatOptions.map((option) => option.value)).not.toContain("wmv");
    await expect(page.getByRole("button", { name: "Download WebM" })).toBeEnabled();
    await expect(page.getByText("WebM export starts only when")).toBeVisible();
    await expect(
      page.getByText(
        "Your message is not uploaded to MorseWords servers or stored in a database.",
      ),
    ).toBeVisible();

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts.map((script) => script.textContent ?? "").join("\n"),
      );
    expect(jsonLd).toContain(CANONICAL_URL);
    expect(jsonLd).toContain("WebApplication");
  });

  test("exports every selected native canvas resolution at its real dimensions", async ({
    page,
  }, testInfo) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("E");
    await page.getByLabel("File name").fill("video-quality-check");

    await expect(
      page.getByRole("radio", { name: "1080p (1920 x 1080)" }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      page.getByText("Export quality: 1080p (1920 x 1080)."),
    ).toBeVisible();

    const allExpected = [
      ["720p (1280 x 720)", { height: 720, width: 1280 }, 5_000_000],
      ["1080p (1920 x 1080)", { height: 1080, width: 1920 }, 9_000_000],
      ["1440p (2560 x 1440)", { height: 1440, width: 2560 }, 16_000_000],
      ["4K (3840 x 2160)", { height: 2160, width: 3840 }, 32_000_000],
    ] as const;
    // A native 4K capture is exercised once on desktop. Mobile still checks
    // its UI/planning path elsewhere without allocating an extra 4K canvas.
    const expected =
      testInfo.project.name === "mobile-chromium"
        ? allExpected.filter(([label]) => !label.startsWith("4K"))
        : allExpected;
    for (const [label, size, minimumBitrate] of expected) {
      await page.getByRole("radio", { name: label }).click();
      await expect(page.getByText(`Export quality: ${label}.`)).toBeVisible();
      if (label.startsWith("4K")) {
        await expect(page.getByTestId("morse-video-4k-warning")).toBeVisible();
      }
      await expect(page.locator("[data-mw-video-generator-ready='true']")).toBeVisible();
      const option = page.getByLabel("Video format").locator('option[value="webm"]');
      if (await option.evaluate(el => (el as HTMLOptionElement).disabled)) {
        // Higher-resolution capability is browser-specific; required core 720p/1080p
        // must not silently disappear in this reference Chromium suite.
        expect(["1440p (2560 x 1440)", "4K (3840 x 2160)"]).toContain(label);
        await expect(option).toHaveText(/WebM export.*unavailable/);
        await expect(page.getByRole("button", { name: "Download WebM" })).toBeDisabled();
        testInfo.annotations.push({ type: "real-browser limitation", description: label + " WebM unavailable" });
        continue;
      }
      await page.getByLabel("File name").fill("video-quality-"+size.width+"x"+size.height);
      const file = await downloadVideoFile(page, testInfo);
      expect(file.filename).toBe("video-quality-"+size.width+"x"+size.height+".webm");
      expectContainer(file.bytes, "webm");
      expect(await decodeMostRecentNativeVideoFrame(page)).toMatchObject(size);
      const configured = (await readNativeVideoConfigurations(page)).at(-1);
      expect(configured).toMatchObject(size);
      expect(configured?.bitrate ?? 0).toBeGreaterThanOrEqual(minimumBitrate);
    }
  });

  test("alias and sitemaps use the canonical video generator URL", async ({
    page,
    request,
  }) => {
    await page.goto("/sitemap", { waitUntil: "domcontentloaded" });
    await expect(page.locator(`a[href="${CANONICAL_PATH}"]`).first()).toBeVisible();
    await expect(page.locator(`a[href="${ALIAS_PATH}"]`)).toHaveCount(0);

    const aliasResponse = await request.get(ALIAS_PATH, { maxRedirects: 0 });
    expect(aliasResponse.status()).toBe(301);
    expect(aliasResponse.headers().location).toBe(CANONICAL_PATH);

    const xmlResponse = await request.get("/sitemap.xml");
    expect(xmlResponse.ok()).toBe(true);
    const xml = await xmlResponse.text();
    const locs = sitemapLocs(xml);
    expect(xml).toContain(CANONICAL_URL);
    expect(locs).not.toContain(absoluteUrl(ALIAS_PATH));
  });

  test("text and Morse modes report issues, disable blank export, and avoid raw storage", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill(`${RAW_SECRET_TEXT} snowman \u2603`);

    await expect(page.getByText("Unsupported characters are ignored")).toBeVisible();
    await expect(page.getByLabel("Generated Morse output")).toHaveValue(/\.--\./);
    await expectNoRawInputInStorage(page, RAW_SECRET_TEXT);

    await page.getByRole("button", { name: "Morse code to video" }).click();
    await page.getByLabel("Morse code to turn into a video").fill("... --- ... $");
    await expect(page.getByText("Invalid Morse input characters: $")).toBeVisible();
    await expect(page.getByRole("button", { name: "Download WebM" })).toBeEnabled();

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.getByLabel("Morse code to turn into a video")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Download WebM" })).toBeDisabled();
    await expect(page.getByText("Add text or typed Morse")).toBeVisible();
  });

  test("video preferences persist without saving raw source input", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill(RAW_SECRET_TEXT);
    await page.getByRole("radio", { name: /Dot/ }).click();
    await page.getByRole("radio", { name: "4K (3840 x 2160)" }).click();
    await page.getByLabel("File name").fill("private-video-title");

    await expect
      .poll(() =>
        page.evaluate((key) => localStorage.getItem(key), VIDEO_GENERATOR_PREFERENCES_KEY),
      )
      .toContain('"visualStyle":"dot"');
    await expect
      .poll(() =>
        page.evaluate((key) => localStorage.getItem(key), VIDEO_GENERATOR_PREFERENCES_KEY),
      )
      .toContain('"resolution":"4k"');
    await expect
      .poll(() =>
        page.evaluate((key) => localStorage.getItem(key), VIDEO_GENERATOR_PREFERENCES_KEY),
      )
      .toContain('"fileName":"private-video-title"');
    await expectNoRawInputInStorage(page, RAW_SECRET_TEXT);

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForRouteReady(page);
    await expect(
      page.locator("[data-mw-video-generator-ready='true']"),
    ).toBeVisible();
    await expect(page.getByTestId("morse-video-preview-dot")).toBeVisible();
    await expect(
      page.getByRole("radio", { name: "4K (3840 x 2160)" }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(page.getByLabel("Message to turn into a Morse code video")).not.toHaveValue(
      RAW_SECRET_TEXT,
    );
  });

  test("visual styles, warning, audio controls, and preview stay scoped", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);

    await expect(page.getByTestId("morse-video-preview-lightbulb")).toBeVisible();
    await expect(page.getByTestId("morse-video-full-frame-warning")).toHaveCount(0);
    await page.getByRole("radio", { name: /Dot/ }).click();
    await expect(page.getByTestId("morse-video-preview-dot")).toBeVisible();
    await page.getByRole("radio", { name: /Full-frame flash/ }).click();
    await expect(page.getByTestId("morse-video-preview-full-frame")).toBeVisible();
    await expect(page.getByTestId("morse-video-full-frame-warning")).toHaveCount(1);
    await expect(page.getByText("Strobe warning:")).toBeVisible();
    await expect(page.locator(".mw-strobe-flash")).toHaveCount(0);

    await page.getByRole("button", { name: "Play visual preview" }).click();
    await expect(page.getByTestId("morse-video-preview")).toHaveAttribute(
      "data-preview-playing",
      "true",
    );
    await expect(page.locator(".mw-strobe-flash")).toHaveCount(0);
    await page.getByRole("button", { name: "Stop visual preview" }).click();

    await page.getByRole("radio", { name: /Animated Morse signal/ }).click();
    await expect(page.getByTestId("morse-video-preview-morse-text")).toBeVisible();
    const nativeAudio = await page.evaluate(() => typeof AudioContext !== "undefined" || typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext !== "undefined");
    if (!nativeAudio) {
      await expect(page.getByRole("button", { name: "Include audio track" })).toBeDisabled();
      await expect(page.getByLabel("Tone preset")).toHaveCount(0);
    } else {
      await expect(page.getByLabel("Tone preset")).toBeVisible();
      await page.getByRole("button", { name: "Include audio track" }).click();
      await expect(page.getByLabel("Tone preset")).toHaveCount(0);
      await expect(page.getByLabel("Pitch")).toHaveCount(0);
      await page.getByRole("button", { name: "Include audio track" }).click();
      await expect(page.getByLabel("Tone preset")).toBeVisible();
    }
  });

  test("preview syncs visual signal, readable text, and timeline markers", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await installPreviewAudioProbe(page);
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("ABCDE FGHIJ KLMNO PQRST visual preview");
    await expectVideoPreviewUsesModuleWidth(page);

    const textLayers = page.getByTestId("morse-video-preview-text-layers");
    const timelineMarker = page.getByTestId("morse-video-preview-timeline");
    await expect(textLayers).toHaveAttribute("data-active-character", /./);
    await expect(timelineMarker).toHaveAttribute("data-active-character", /./);
    const beforeSeek = (await textLayers.getAttribute("data-active-character")) ?? "";

    await page.getByRole("button", { name: "Play visual preview" }).click();
    await expect(page.getByTestId("morse-video-preview")).toHaveAttribute(
      "data-preview-playing",
      "true",
    );
    await expect
      .poll(async () =>
        (await readPreviewAudioEvents(page)).includes("oscillator-start"),
      )
      .toBe(true);
    await expect
      .poll(() =>
        page
          .getByTestId("morse-video-preview-lightbulb")
          .getAttribute("data-preview-active"),
      )
      .toBe("true");
    await page.getByRole("button", { name: "Stop visual preview" }).click();

    await page.getByRole("radio", { name: /Dot/ }).click();
    await page.getByRole("button", { name: "Play visual preview" }).click();
    await expect
      .poll(() =>
        page
          .getByTestId("morse-video-preview-dot")
          .getAttribute("data-preview-active"),
      )
      .toBe("true");
    await page.getByRole("button", { name: "Stop visual preview" }).click();

    await page.getByRole("radio", { name: /Full-frame flash/ }).click();
    await page.getByRole("button", { name: "Play visual preview" }).click();
    await expect(page.getByTestId("morse-video-preview-frame")).toHaveAttribute(
      "data-full-frame-active",
      "true",
    );
    await expect(
      page.getByTestId("morse-video-preview-full-frame"),
    ).toHaveAttribute("data-preview-active", "true");
    await page.getByRole("button", { name: "Stop visual preview" }).click();

    const timeline = page.getByLabel("Video preview timeline");
    const timelineBox = await timeline.boundingBox();
    expect(timelineBox).not.toBeNull();
    await timeline.click({
      position: {
        x: timelineBox!.width * 0.72,
        y: timelineBox!.height / 2,
      },
    });
    await expect
      .poll(() => timeline.getAttribute("aria-valuenow"))
      .not.toBe("0");
    await expect(timeline).not.toHaveAttribute("aria-valuenow", "NaN");
    await expect
      .poll(() => textLayers.getAttribute("data-active-character"))
      .not.toBe(beforeSeek);
    expect(await textLayers.getAttribute("data-active-morse")).toBe(
      await timelineMarker.getAttribute("data-active-morse"),
    );
    await expect(
      page.getByTestId("morse-video-preview-active-morse-word"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Play visual preview" }).click();
    await expect(page.getByTestId("morse-video-preview")).toHaveAttribute(
      "data-preview-playing",
      "true",
    );
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("Replacement source stops preview");
    await expect(page.getByTestId("morse-video-preview")).toHaveAttribute(
      "data-preview-playing",
      "false",
    );
  });

  test("keeps export geometry aligned to the protected DOM preview at canonical timestamps", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop-chromium",
      "This is the protected 1056 × 594 desktop DOM reference geometry.",
    );
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("SOS HELP");
    await page
      .getByRole("button", { name: "Show English text overlay" })
      .click();

    const timeline = buildMorseVideoTimelineFromMorse(
      textToMorse("SOS HELP", { wordSeparator: "spaces" }),
      { charWpm: 18, farnsworthWpm: 12, tailPaddingMs: 160 },
      "SOS HELP",
    );
    const checkpoints = [
      { expectedCharacter: "S", progress: 0 },
      { expectedCharacter: "O", progress: 0.2 },
      {
        expectedCharacter: "H",
        progress: 0.5,
      },
    ];

    for (const checkpoint of checkpoints) {
      const pageDurationMs = Number(
        await page
          .getByLabel("Video preview timeline")
          .getAttribute("aria-valuemax"),
      );
      const elapsedMs = await seekProtectedPreviewTo(
        page,
        pageDurationMs * checkpoint.progress,
      );
      const previewGeometry = await readProtectedPreviewGeometry(page);
      const exportScene = buildMorseVideoSceneSnapshot({
        elapsedMs: (elapsedMs / pageDurationMs) * timeline.durationMs,
        frame: getMorseVideoFrameSize("1080p"),
        resolvedBackgroundStyle: "warm-morsewords",
        settings: {
          ...DEFAULT_MORSE_VIDEO_SETTINGS,
          backgroundStyle: "warm-morsewords",
          resolution: "1080p",
          showMorseSymbols: true,
          showPlainText: true,
          visualStyle: "lightbulb",
        },
        timeline,
      });

      expect(previewGeometry.frame).toEqual({ height: 594, width: 1056 });
      expect(previewGeometry.activeCharacter).toBe(checkpoint.expectedCharacter);
      expect(exportScene.frameState.activeCharacter).toBe(
        previewGeometry.activeCharacter,
      );
      expect(exportScene.frameState.activeCharacterMorse).toBe(
        previewGeometry.activeMorse,
      );
      expect(previewGeometry.lightbulb).toMatchObject({
        centerX: 0.5,
        centerY: 222 / 594,
        height: 120 / 594,
      });
      expect(previewGeometry.morse).toMatchObject({
        centerY: 322.5 / 594,
        height: 49 / 594,
        y: 298 / 594,
      });
      expect(previewGeometry.text).toMatchObject({
        centerY: 379.5 / 594,
        height: 49 / 594,
        y: 355 / 594,
      });
      expect(previewGeometry.activeMorseWord?.height).toBeCloseTo(49 / 594, 5);
      expect(previewGeometry.activeMorseCharacter?.height).toBeCloseTo(
        45 / 594,
        5,
      );
      expect(previewGeometry.activeTextWord?.height).toBeCloseTo(49 / 594, 5);
      expect(previewGeometry.activeTextCharacter?.height).toBeCloseTo(
        45 / 594,
        5,
      );
      expect(exportScene.signal.centerY).toBeCloseTo(
        previewGeometry.lightbulb!.centerY,
        5,
      );
      expect(exportScene.layout.textStartY).toBeCloseTo(
        previewGeometry.morse!.centerY,
        5,
      );
      expect(exportScene.layout.textLineGap).toBeCloseTo(
        previewGeometry.text!.centerY - previewGeometry.morse!.centerY,
        5,
      );
    }
  });

  test("keeps Morse and English overlays independent without fabricating decoded text", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);

    const morseOverlay = page.getByRole("button", {
      name: "Show Morse text overlay",
    });
    const englishOverlay = page.getByRole("button", {
      name: "Show English text overlay",
    });
    await expect(morseOverlay).toHaveAttribute("aria-pressed", "true");
    await expect(englishOverlay).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toHaveCount(0);

    await englishOverlay.click();
    await expect(englishOverlay).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("morse-video-preview-morse-overlay")).toBeVisible();
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toBeVisible();

    await morseOverlay.click();
    await expect(morseOverlay).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("morse-video-preview-morse-overlay")).toHaveCount(0);
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toBeVisible();

    await englishOverlay.click();
    await expect(page.getByTestId("morse-video-preview-text-layers")).toHaveCount(0);
    await expect(
      page.getByTestId("morse-video-preview-active-morse-word"),
    ).toHaveCount(0);
    await expect(
      page.getByTestId("morse-video-preview-active-text-word"),
    ).toHaveCount(0);

    await morseOverlay.click();
    await expect(page.getByTestId("morse-video-preview-morse-overlay")).toBeVisible();
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toHaveCount(0);

    await englishOverlay.hover();
    expect(
      await englishOverlay.evaluate((element) => element.matches(":hover")),
    ).toBe(true);
    await englishOverlay.focus();
    expect(
      await englishOverlay.evaluate((element) => element === document.activeElement),
    ).toBe(true);
    expect(await englishOverlay.getAttribute("class")).toMatch(/focus-visible/);

    await page.getByRole("radio", { name: "Dark MorseWords" }).click();
    await englishOverlay.click();
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toBeVisible();
    await expect(
      page.getByTestId("morse-video-preview-active-text-word"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Morse code to video" }).click();
    const morseInput = page.getByLabel("Morse code to turn into a video");
    await morseInput.fill("... --- ...");
    await expect(englishOverlay).toBeEnabled();
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toContainText(
      "SOS",
    );

    await morseInput.fill("... --- ... $");
    await expect(englishOverlay).toBeDisabled();
    await expect(englishOverlay).toHaveAttribute(
      "aria-describedby",
      "video-english-overlay-unavailable",
    );
    await expect(
      page.getByText(
        "English text is available after the source can be decoded reliably.",
      ),
    ).toBeVisible();
    await expect(page.getByTestId("morse-video-preview-text-overlay")).toHaveCount(0);
  });

  test("unsupported browser video APIs disable WebM export with a clear message", async ({
    page,
  }) => {
    await installUnsupportedVideoRecorder(page);
    await openVideoGenerator(page);

    await expect(page.getByRole("button", { name: "Download WebM" })).toBeDisabled();
    await expect(
      page.locator("#video-download-disabled-reason"),
    ).toBeVisible();
  });

  test("waits for required export fonts and fails cleanly before recording", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await page.addInitScript(() => {
      Object.defineProperty(document, "fonts", {
        configurable: true,
        value: {
          check: () => false,
          load: () => Promise.reject(new Error("font unavailable")),
          ready: Promise.resolve(),
        },
      });
    });
    await openVideoGenerator(page);

    const before=await readNativeVideoConfigurations(page);
    await page.getByRole("button", { name: "Download WebM" }).click();
    await expect(page.getByRole("alert")).toContainText(
      /could not prepare its required fonts/i,
    );
    expect(await readNativeVideoConfigurations(page)).toEqual(before);
  });

  test("downloads a direct WebM and cancels stale work", async ({
    page,
  }, testInfo) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    const audioTrack = page.getByRole("button", { name: "Include audio track" });
    if (await audioTrack.isEnabled()) await audioTrack.click();
    await expect(audioTrack).toHaveAttribute("aria-pressed", "false");
    await page.getByLabel("Message to turn into a Morse code video").fill("SOS");
    await page.getByLabel("File name").fill("short-sos-video");
    let downloads=0; page.on("download",()=>downloads++);
    const video = await downloadVideoFile(page, testInfo);
    expect(video.filename).toBe("short-sos-video.webm");
    expectContainer(video.bytes, "webm");
    await expect(
      page.getByText("1 WebM file generated; download request sent."),
    ).toBeVisible();
    await expect(page.getByText("Last download")).toBeVisible();

    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("SOS HELP ".repeat(20));
    await page.getByRole("button", { name: "Download WebM" }).click();
    await expect(page.getByRole("button", { name: "Cancel download" })).toBeEnabled();
    await page.getByRole("button", { name: "Cancel download" }).click();
    await expect(page.getByText("Video download cancelled.")).toBeVisible();

    await page.getByRole("button", { name: "Download WebM" }).click();
    await expect(page.getByRole("button", { name: "Cancel download" })).toBeEnabled();
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("Replacement video source");
    await expect(
      page.getByText("Input or settings changed; video download cancelled."),
    ).toBeVisible();
    await expect(
      page.getByText("1 WebM file generated; download request sent."),
    ).toHaveCount(0);
    await page.waitForTimeout(400);
    expect(downloads).toBe(1);
  });

  test("short deterministic export starts and produces a real decodable first frame without recorder capture", async ({ page }, testInfo) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    const audioTrack = page.getByRole("button", { name: "Include audio track" });
    if (await audioTrack.getAttribute("aria-pressed") === "true") await audioTrack.click();
    await page.getByLabel("Message to turn into a Morse code video").fill("E");
    await page.getByLabel("File name").fill("single-mark-first-frame");
    const file = await downloadVideoFile(page, testInfo);
    expect(file.filename).toBe("single-mark-first-frame.webm");
    expectContainer(file.bytes, "webm");
    expect(await decodeMostRecentNativeVideoFrame(page)).toMatchObject({width:1920,height:1080});
  });

  test("native deterministic encoder keeps real video MIME types aligned with filenames", async ({
    page,
  }, testInfo) => {
    await installNativeVideoProbe(page);
    await openVideoGenerator(page);
    const option = page.getByLabel("Video format").locator('option[value="webm"]');
    if (await option.evaluate(el => (el as HTMLOptionElement).disabled)) {
      await expect(page.getByRole("button", { name: "Download WebM" })).toBeDisabled();
      await expect(option).toHaveText(/WebM export.*unavailable/);
      test.skip(true, "This browser cannot provide verified native WebM export; unsupported UI verified, native recording cannot be certified.");
    }
    await page.getByLabel("Video format").selectOption("webm");
    await page.getByLabel("Message to turn into a Morse code video").fill("E");
    await page.getByLabel("File name").fill("native-morse-video");

    const webm = await downloadVideoFile(page, testInfo);
    expect(webm.filename).toBe("native-morse-video.webm");
    expectContainer(webm.bytes, "webm");
    const webmCapture = await page.evaluate(
      () => {
        const blob = (
          window as typeof window & {
            __morseNativeVideoBlobs?: Blob[];
          }
        ).__morseNativeVideoBlobs?.at(-1);
        return blob ? { size: blob.size, type: blob.type } : null;
      },
    );
    expect(webmCapture?.type).toMatch(/^video\/webm/i);
    expect(webmCapture?.size ?? 0).toBeGreaterThan(0);
    const webmFrame = await decodeMostRecentNativeVideoFrame(page);
    expect(webmFrame).toMatchObject({
      containsRequestedFilename: false,
      height: 1080,
      width: 1920,
    });
    expect(webmFrame?.nonBackgroundBrandingPixelCount ?? 0).toBeGreaterThan(0);
    for (const corner of webmFrame?.corners ?? []) {
      // A decoded warm frame reaches every edge; there is no encoded black
      // pillarbox or letterbox to mistake for media-player chrome.
      expect(corner[0]).toBeGreaterThan(230);
      expect(corner[1]).toBeGreaterThan(225);
      expect(corner[2]).toBeGreaterThan(220);
    }

    const mp4Option = page
      .getByLabel("Video format")
      .locator('option[value="mp4"]');
    if (!(await mp4Option.evaluate(el => (el as HTMLOptionElement).disabled))) {
      await page.getByLabel("Video format").selectOption("mp4");
      const mp4Button = page.getByRole("button", { name: "Download MP4" });
      await expect(mp4Button).toBeEnabled();
      await page.getByLabel("File name").fill("native-morse-video-mp4");
      const mp4 = await downloadVideoFile(page, testInfo, "Download MP4");
      expect(mp4.filename).toBe("native-morse-video-mp4.mp4");
      expectContainer(mp4.bytes, "mp4");
      const mp4Capture = await page.evaluate(
        () => {
          const blob = (
            window as typeof window & {
              __morseNativeVideoBlobs?: Blob[];
            }
          ).__morseNativeVideoBlobs?.at(-1);
          return blob ? { size: blob.size, type: blob.type } : null;
        },
      );
      expect(mp4Capture?.type).toMatch(/^video\/mp4/i);
      expect(mp4Capture?.size ?? 0).toBeGreaterThan(0);
      const mp4Frame = await decodeMostRecentNativeVideoFrame(page);
      expect(mp4Frame).toMatchObject({
        containsRequestedFilename: false,
        height: 1080,
        width: 1920,
      });
      for (const corner of mp4Frame?.corners ?? []) {
        expect(corner[0]).toBeGreaterThan(230);
        expect(corner[1]).toBeGreaterThan(225);
        expect(corner[2]).toBeGreaterThan(220);
      }
    } else {
      await expect(
        page.getByLabel("Video format").locator('option[value="mp4"]'),
      ).toHaveText(/MP4 export.*unavailable/);
    }
  });

  test("rejects recorder-only claims for both formats when deterministic support is absent", async ({page}) => {
    await installFastVideoRecorder(page, {mp4:true});
    await openVideoGenerator(page, "default");
    await expect(page.getByLabel("Video format").locator('option[value="webm"]')).toHaveAttribute("disabled","");
    await expect(page.getByLabel("Video format").locator('option[value="mp4"]')).toHaveAttribute("disabled","");
    await expect(page.getByRole("button", { name: /Download (WebM|MP4)/ })).toBeDisabled();
    expect(await readRecordedVideoMimeTypes(page)).toEqual([]);
  });

  test("rejects a mismatched real encoded container type and retries the same part", async ({page}, testInfo) => {
    await installNativeVideoProbe(page);
    await page.addInitScript(() => {
      const NativeBlob=window.Blob;
      let mismatch=true;
      let injected=0;
      Object.defineProperty(window,"__allowCorrectVideoType",{value:()=>{mismatch=false;}});
      Object.defineProperty(window,"__morseMismatchCount",{get:()=>injected});
      window.Blob=new Proxy(NativeBlob,{construct(target,args) {
        if(mismatch && args[1]?.type === "video/mp4") {
          injected++;
          return Reflect.construct(target,[args[0],{...args[1],type:"video/webm"}]);
        }
        return Reflect.construct(target,args);
      }}) as typeof Blob;
    });
    await openVideoGenerator(page,"mp4");
    const option=page.getByLabel("Video format").locator('option[value="mp4"]');
    if(await option.evaluate(el => (el as HTMLOptionElement).disabled)) {
      await expect(option).toHaveText(/MP4 export.*unavailable/);
      test.skip(true,"Native MP4 unsupported in this browser; container-mismatch injection cannot certify MP4.");
    }
    await page.getByLabel("Message to turn into a Morse code video").fill("SOS");
    await page.getByLabel("File name").fill("mp4-retry");
    let downloads=0;page.on("download",()=>downloads++);
    await page.getByRole("button",{name:"Download MP4"}).click();
    await expect(page.getByRole("button",{name:"Retry part 1"})).toBeVisible();
    await expect(page.getByRole("alert")).toHaveText("The MP4 video export could not be completed. Retry from the current part.");
    expect(await page.evaluate(()=>(window as typeof window & {__morseMismatchCount:number}).__morseMismatchCount)).toBeGreaterThan(0);
    expect(downloads).toBe(0);
    await page.evaluate(()=> (window as typeof window & {__allowCorrectVideoType:()=>void}).__allowCorrectVideoType());
    const pending=page.waitForEvent("download",{timeout:30_000});
    await page.getByRole("button",{name:"Retry part 1"}).click();
    const downloaded=await pending;
    expect(downloaded.suggestedFilename()).toBe("mp4-retry.mp4");
    const filePath=testInfo.outputPath(downloaded.suggestedFilename());
    await downloaded.saveAs(filePath);
    expectContainer(fs.readFileSync(filePath),"mp4");
    expect(downloads).toBe(1);
  });

  test("does not expose video formats when MIME support cannot be verified", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window,"VideoEncoder",{configurable:true,value:undefined});
      Object.defineProperty(window,"AudioEncoder",{configurable:true,value:undefined});
      class UnverifiedMediaRecorder {
        state = "inactive";
      }
      Object.defineProperty(window, "MediaRecorder", {
        configurable: true,
        value: UnverifiedMediaRecorder,
      });
      HTMLCanvasElement.prototype.captureStream = function captureStream() {
        return new MediaStream();
      };
    });
    await openVideoGenerator(page);
    await expect(page.getByRole("button", { name: "Download WebM" })).toBeDisabled();
    await expect(
      page.getByText("No verified video export is available at these settings. Try a different resolution or browser.",{exact:true}),
    ).toBeVisible();
  });

  test("missing native audio encoder requires explicit silent choice", async ({page}, testInfo) => {
    await installNativeVideoProbe(page);
    await page.addInitScript(()=>Object.defineProperty(window,"AudioEncoder",{configurable:true,value:undefined}));
    await openVideoGenerator(page,"default");
    const audio = page.getByRole("button",{name:"Include audio track"});
    await expect(audio).toHaveAttribute("aria-pressed","true");
    const webmOption=page.getByLabel("Video format").locator('option[value="webm"]');
    await expect(webmOption).toHaveAttribute("disabled","");
    await expect(page.getByRole("button",{name:/Download (WebM|MP4)/})).toBeDisabled();
    await audio.click();
    await expect(audio).toHaveAttribute("aria-pressed","false");
    await expect(webmOption).not.toHaveAttribute("disabled","");
    await page.getByLabel("Video format").selectOption("webm");
    await page.getByLabel("Message to turn into a Morse code video").fill("E");
    const file=await downloadVideoFile(page,testInfo);
    expectContainer(file.bytes,"webm");
  });

  test("dark preview Morse highlight and timeline marker stay readable", async ({
    page,
  }) => {
    await installNativeVideoProbe(page);
    await page.addInitScript(() => {
      window.localStorage.setItem("morsewords-theme", "dark");
      document.documentElement.dataset.theme = "dark";
    });
    await openVideoGenerator(page);
    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("Dark mode highlight contrast SOS HELP");
    await page.getByRole("radio", { name: "Dark MorseWords" }).click();

    await expect(
      page.getByTestId("morse-video-preview-active-morse-word"),
    ).toBeVisible();
    await expect(
      page.getByTestId("morse-video-preview-timing-strip-playhead"),
    ).toBeVisible();
    expect(
      await contrastAgainstRenderedBackground(
        page,
        '[data-testid="morse-video-preview-active-morse-word"]',
      ),
    ).toBeGreaterThanOrEqual(4.5);
    await expect(
      page.getByTestId("morse-video-preview-timing-strip-playhead"),
    ).toHaveClass(/bg-sky-300/);
  });

  test("long input plans ordered parts, keeps mobile layout, and stays clean", async ({
    page,
  }, testInfo) => {
    const consoleEntries = collectConsoleErrors(page);
    await installNativeVideoProbe(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await openVideoGenerator(page);

    await page
      .getByLabel("Message to turn into a Morse code video")
      .fill("ALPHA BRAVO CHARLIE ".repeat(400));
    const exportPlan = page.getByTestId("morse-export-plan");
    await expect(exportPlan).toBeVisible();
    await expect(exportPlan).toHaveAttribute("data-export-format", "webm");
    await expect
      .poll(async () => Number(await exportPlan.getAttribute("data-export-part-count")))
      .toBeGreaterThan(1);
    await expect(page.getByTestId("morse-export-split-note")).toBeVisible();
    await expect(
      page.getByText(/browser may ask you to allow multiple downloads/i),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Download WebM" })).toBeEnabled();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(consoleEntries, testInfo.title).toEqual([]);
  });
});
