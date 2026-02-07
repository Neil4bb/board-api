const API_URL = '/posts';

async function renderPosts() {
    const container = document.getElementById('posts-container');
    try {
        const res = await fetch(API_URL);
        const result = await res.json();
        const posts = result.data; 

        if (!posts || !Array.isArray(posts)) {
            container.innerHTML = '<p>目前沒有資料</p>';
            return;
        }
        
        // --- 開始替換這一段渲染邏輯 ---
        container.innerHTML = posts.sort((a,b) => b.id - a.id).map(post => {
            // 1. 定義 CloudFront 網域名稱 
            const CLOUDFRONT_URL = 'https://d1dv0vnrdernn0.cloudfront.net';
            
            let displayImageUrl = '';
            if (post.image_url) {
                // 將原始 S3 網址拆開，只取出後面的路徑 
                const urlParts = post.image_url.split('.amazonaws.com');
                const path = urlParts[1];
                // 拼接成 CloudFront 網址
                displayImageUrl = `${CLOUDFRONT_URL}${path}`;
            }

            return `
                <div class="post-card">
                    ${displayImageUrl ? `<img src="${displayImageUrl}" class="post-image">` : ''}
                    <div class="post-content">
                        <strong>Post #${post.id}</strong><br>
                        ${post.content || ''}
                    </div>
                </div>
            `;
        }).join('');
        // --- 結束替換 ---

    } catch (err) {
        console.error(err);
        container.innerHTML = '<p style="text-align:center; color:red;">無法載入留言</p>';
    }
}

document.getElementById('postForm').onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const content = document.getElementById('textContent').value;
    const file = document.getElementById('imageFile').files[0];

    if (!content.trim() && !file) {
        alert('請至少輸入文字或選擇一張圖片！');
        return;
    }

    const formData = new FormData();
    if (content.trim()) formData.append('content', content);
    if (file) formData.append('image', file);

    try {
        btn.disabled = true;
        btn.innerText = '發布中...';
        const res = await fetch(API_URL, { method: 'POST', body: formData });
        if (res.ok) {
            document.getElementById('postForm').reset();
            await renderPosts(); 
        }
    } catch (err) {
        alert('發布失敗');
    } finally {
        btn.disabled = false;
        btn.innerText = '發布';
    }
};

window.onload = renderPosts;