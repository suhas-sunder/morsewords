import React from "/tmp/morse-w16-recovery-20261229/node_modules/react";
import {createRoot} from "/tmp/morse-w16-recovery-20261229/node_modules/react-dom/client";
import MorseVideoGeneratorTool from "/tmp/morse-w16-recovery-20261229/app/client/components/morse-code-video-generator/MorseVideoGeneratorTool";
import {detectBookVideoSupport} from "/tmp/morse-w16-recovery-20261229/app/client/components/morse-code-book-translator/bookVideoSupport";
Object.assign(window,{bookSupport:detectBookVideoSupport});
createRoot(document.getElementById("root")!).render(React.createElement(MorseVideoGeneratorTool,{softwareDiagnostic:location.pathname==="/diagnostic"}));
