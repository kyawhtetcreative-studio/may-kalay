/* Privacy-friendly visitor analytics. Tracking stays disabled until a valid Umami website ID is configured. */
(()=>{
  const id=window.MAY_KALAY_ANALYTICS_WEBSITE_ID;
  if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return;
  if(document.querySelector('script[data-website-id="'+id+'"]'))return;
  const script=document.createElement('script');
  script.defer=true;
  script.src='https://cloud.umami.is/script.js';
  script.dataset.websiteId=id;
  script.dataset.autoTrack='true';
  script.dataset.domains='kyawhtetcreative-studio.github.io';
  document.head.appendChild(script);
})();
