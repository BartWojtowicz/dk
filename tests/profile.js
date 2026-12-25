"use strict";

// Run before game.js in a disposable profile. See docs/visual-checks.md.
(function () {
  const started=performance.now(), create=createScene, build=boulevard, init=renderer;
  const samples=[], pending=[];
  let bytes=0, peak=0, sample, startup;
  const gl=document.getElementById("world").getContext("webgl",{alpha:false,antialias:true});
  const timer=gl.getExtension("EXT_disjoint_timer_query");

  function beginPass(pass) {
    const query=timer.createQueryEXT();
    timer.beginQueryEXT(timer.TIME_ELAPSED_EXT,query);
    pending.push({query,row:sample,pass});
  }
  function collect() {
    const invalid=gl.getParameter(timer.GPU_DISJOINT_EXT);
    while (pending.length) {
      const {query,row,pass}=pending[0];
      if (!invalid && !timer.getQueryObjectEXT(query,timer.QUERY_RESULT_AVAILABLE_EXT)) break;
      if (!invalid) row[pass]=timer.getQueryObjectEXT(query,timer.QUERY_RESULT_EXT)/1e6;
      timer.deleteQueryEXT(query);
      pending.shift();
    }
  }

  boulevard=road=>{
    const start=performance.now(), result=build(road);
    sample.mesh+=performance.now()-start;
    return result;
  };
  renderer=canvas=>{
    const gfx=init(canvas);
    return {...gfx,
      upload(mesh) {
        const model=gfx.upload(mesh);
        bytes+=model.count*32;
        peak=Math.max(peak,bytes);
        return model;
      },
      remove(model) {
        bytes-=model.count*32;
        gfx.remove(model);
      },
      cut(...args) {
        if (timer) {
          timer.endQueryEXT(timer.TIME_ELAPSED_EXT);
          beginPass(args.length?"gpuShore":"gpuAfterShore");
        }
        gfx.cut(...args);
      },
      draw(model,...args) {
        sample.draws++;
        sample.vertices+=model.count;
        gfx.draw(model,...args);
      }
    };
  };
  createScene=(canvas,city)=>{
    const scene=create(canvas,city);
    return {...scene,render(car,...args) {
      const start=performance.now();
      sample={start,road:car.road.name,mesh:0,draws:0,vertices:0};
      if (timer) {
        collect();
        beginPass("gpu");
      }
      const result=scene.render(car,...args);
      if (timer) timer.endQueryEXT(timer.TIME_ELAPSED_EXT);
      sample.cpu=performance.now()-start;
      startup??=performance.now()-started;
      samples.push(sample);
      return result;
    }};
  };

  window.readFrames=()=>{
    if (timer) collect();
    const rows=samples.splice(0);
    const times=rows.slice(1).map((r,i)=>r.start-rows[i].start).sort((a,b)=>a-b);
    const percentiles=[50,95,99,100].map(p=>times[Math.ceil(p*times.length/100)-1]);
    return {startup,peak,percentiles,rows};
  };
})();
