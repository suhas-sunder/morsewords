import Original from "./libav-webm-original.mjs";
export default {...Original, async LibAV(options) {
  const av=await Original.LibAV(options);
  const init=av.ff_init_encoder.bind(av);
  av.ff_init_encoder=async (name,options)=>{
    if(name==="libvpx"){
      console.log("INDEPENDENT_REPLACEMENT_USED");
      return init(name,{...options,ctx:{...options.ctx,bit_rate:800000}});
    }
    return init(name,options);
  };
  return av;
}};
