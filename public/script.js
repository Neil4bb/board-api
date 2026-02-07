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
        
        container.innerHTML = posts.sort((a,b) => b.id - a.id).map(post => `
            <div class="post-card">
                ${post.image_url ? `<img src="${post.image_url}" class="post-image">` : ''}
                <div class="post-content">
                    <strong>Post #${post.id}</strong><br>
                    ${post.content || ''}
                </div>
            </div>
        `).join('');
    } catch (err) {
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
        const res = await fetch(API_URL, { method: 'POST', body: formData });
        if (res.ok) {
            document.getElementById('postForm').reset();
            await renderPosts(); 
        }
    } catch (err) {
        alert('發布失敗');
    } finally {
        btn.disabled = false;
    }
};

window.onload = renderPosts;