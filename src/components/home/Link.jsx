import React, { useMemo } from 'react';

const RenderRichContent = React.memo(({ html }) => {
const parseHtmlWithEmbeds = (htmlContent) => {
  // 🔧 Remove <p> tags which may wrap raw URLs
htmlContent = htmlContent
  .replace(/<\/?p[^>]*>/gi, '')       
  .replace(/<\/?a[^>]*>/gi, '');      


  const urlRegex = /https?:\/\/[^\s"'<>()]+/gi;


    return htmlContent.replace(urlRegex, (url) => {
      try {
        // Facebook Embeds
        if (url.includes('facebook.com/') || url.includes('fb.watch/')) {
          return `<div class="my-4">
            <iframe 
              src="https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(url)}&show_text=true&width=500" 
              width="100%" 
              height="500" 
              style="border:none;overflow:hidden" 
              scrolling="no" 
              frameborder="0" 
              allowfullscreen="true" 
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            ></iframe>
          </div>`;
        }

        // Twitter/X Embeds
        if (url.includes('twitter.com/') || url.includes('x.com/')) {
          return `<div class="my-4">
            <blockquote class="twitter-tweet">
              <a href="${url}"></a>
            </blockquote>
          </div>`;
        }

        // Instagram Embeds
        if (url.includes('instagram.com/p/') || url.includes('instagr.am/p/')) {
          const postId = url.split('/').filter(Boolean).pop();
          return `<div class="my-4">
            <iframe 
              src="https://www.instagram.com/p/${postId}/embed/captioned/" 
              width="100%" 
              height="700" 
              frameborder="0" 
              scrolling="no" 
              allowtransparency="true"
            ></iframe>
          </div>`;
        }

    // YouTube Embeds
if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
  let videoId;
  const urlObj = new URL(url);

  if (url.includes('youtu.be/')) {
    videoId = urlObj.pathname.split('/')[1].split("?")[0]; // 👈 strip query
  } else {
    videoId = urlObj.searchParams.get('v');
  }

  if (videoId) {
   return `<div class="my-4 aspect-video w-full overflow-hidden rounded-lg">
  <iframe 
    class="w-full h-full"
    src="https://www.youtube.com/embed/${videoId}" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
    allowfullscreen
  ></iframe>
</div>`;

  }
}


        // Image Embeds
     if (/\.(jpeg|jpg|gif|png|webp|svg)$/i.test(url) || url.includes('gstatic.com/images')) {
  return `<img 
    src="${url}" 
    alt="Embedded" 
    class="my-4 rounded max-w-full h-auto" 
    onerror="this.style.display='none'"
  />`;
}


        // Direct Video Embeds
        const videoFormats = ['mp4', 'webm', 'ogg', 'mov'];
        const ext = url.split('.').pop().toLowerCase();
        if (videoFormats.includes(ext)) {
          const type = ext === 'mov' ? 'mp4' : ext;
          return `<div class="my-4">
            <video 
              controls 
              class="max-w-full h-auto rounded"
              poster="https://via.placeholder.com/800x450?text=Video+Preview"
            >
              <source src="${url}" type="video/${type}">
              Your browser does not support the video tag.
            </video>
          </div>`;
        }

        // Default fallback link
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline">${url}</a>`;
      } catch (e) {
        console.error("Failed to process URL:", url, e);
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-600 underline">${url}</a>`;
      }
    });
  };

  const parsedHtml = useMemo(() => parseHtmlWithEmbeds(html), [html]);

  return <div dangerouslySetInnerHTML={{ __html: parsedHtml }} />;
});

export default RenderRichContent;
