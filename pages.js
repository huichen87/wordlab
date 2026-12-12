(() => {
  const origin = 'https://core-word-lab.ryanhu1412.chatgpt.site';
  const nativeFetch = window.fetch.bind(window);
  const api = new Set(['/api/question-bank','/api/feedback','/api/question-reports','/api/diagnostics']);
  const version = new URL('version.json',location.href).pathname;
  let pending;
  function latest(){
    if(pending) return pending;
    pending = new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      const current=window.WORDLAB_RELEASE;
      tag.src=origin+'/release-data.js?check='+Date.now();
      tag.onload=()=>{
        const next=window.WORDLAB_RELEASE;
        window.WORDLAB_RELEASE=current;
        tag.remove();
        resolve(next);
      };
      tag.onerror=()=>{tag.remove();reject(new Error('Version unavailable'))};
      document.head.appendChild(tag);
    }).finally(()=>{pending=null});
    return pending;
  }
  window.fetch=async(input,init)=>{
    if(typeof input==='string'||input instanceof URL){
      const url=new URL(input,location.href);
      if(url.origin===location.origin){
        if(api.has(url.pathname))return nativeFetch(origin+url.pathname+url.search,{...init,credentials:'omit'});
        if(url.pathname===version)return Response.json(await latest());
      }
    }
    return nativeFetch(input,init);
  };
  document.addEventListener('DOMContentLoaded',()=>{
    const main=document.getElementById('main');
    const addLink=()=>{
      const login=main.querySelector('.google-login');
      if(!login||main.querySelector('#original-site'))return;
      const a=document.createElement('a');
      a.id='original-site'; a.href=origin+'/#account'; a.target='_blank'; a.rel='noopener';
      a.textContent='無法登入？前往原站登入並同步進度 ↗';
      a.style.cssText='display:block;margin:16px 0;color:inherit;font-size:14px;text-decoration:underline';
      login.after(a);
    };
    new MutationObserver(addLink).observe(main,{childList:true,subtree:true});
    addLink();
  });
})();
