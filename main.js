const POST_API = "http://localhost:3000/posts";
const COMMENT_API = "http://localhost:3000/comments";

// ================== LOGIC CHO POSTS ==================

async function LoadPosts() {
    let res = await fetch(POST_API);
    let posts = await res.json();
    let body = document.getElementById("body_table");
    body.innerHTML = "";

    posts.forEach(post => {
        // Thêm class 'del' nếu isDeleted là true
        const rowClass = post.isDeleted ? 'class="del"' : '';
        const actionBtn = post.isDeleted 
            ? '<span>Đã xóa mềm</span>' 
            : `<button onclick="SoftDelete('${post.id}')">Xóa mềm</button>`;

        body.innerHTML += `
            <tr ${rowClass}>
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td>
                    <button onclick="EditPost('${post.id}')">Sửa</button>
                    ${actionBtn}
                </td>
            </tr>`;
    });
    AutoGeneratePostId(posts);
}

function AutoGeneratePostId(posts) {
    let maxId = posts.reduce((max, p) => Math.max(max, parseInt(p.id) || 0), 0);
    document.getElementById("id_txt").value = (maxId + 1).toString();
}

async function Save() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("view_txt").value;

    let check = await fetch(`${POST_API}/${id}`);
    
    if (check.ok) {
        // Cập nhật (PATCH để giữ lại isDeleted)
        await fetch(`${POST_API}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, views })
        });
    } else {
        // Thêm mới
        await fetch(POST_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, title, views, isDeleted: false })
        });
    }
    LoadPosts();
}

async function EditPost(id) {
    let res = await fetch(`${POST_API}/${id}`);
    let p = await res.json();
    document.getElementById("id_txt").value = p.id;
    document.getElementById("title_txt").value = p.title;
    document.getElementById("view_txt").value = p.views;
}

async function SoftDelete(id) {
    if (confirm("Xóa mềm post này?")) {
        await fetch(`${POST_API}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isDeleted: true })
        });
        LoadPosts();
    }
}

// ================== LOGIC CHO COMMENTS ==================

async function LoadComments() {
    let res = await fetch(COMMENT_API);
    let comments = await res.json();
    let body = document.getElementById("comment_table");
    body.innerHTML = "";

    comments.forEach(c => {
        body.innerHTML += `
        <tr>
            <td>${c.id}</td>
            <td>${c.text}</td>
            <td>${c.postId}</td>
            <td>
                <button onclick="EditComment('${c.id}')">Sửa</button>
                <button onclick="DeleteComment('${c.id}')">Xóa cứng</button>
            </td>
        </tr>`;
    });
    AutoGenerateCommentId(comments);
}

function AutoGenerateCommentId(comments) {
    let maxId = comments.reduce((max, c) => Math.max(max, parseInt(c.id) || 0), 0);
    document.getElementById("comment_id").value = (maxId + 1).toString();
}

async function SaveComment() {
    let id = document.getElementById("comment_id").value;
    let text = document.getElementById("comment_text").value;
    let postId = document.getElementById("comment_postId").value;

    let check = await fetch(`${COMMENT_API}/${id}`);

    if (check.ok) {
        await fetch(`${COMMENT_API}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, postId })
        });
    } else {
        await fetch(COMMENT_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: id.toString(), text, postId })
        });
    }
    LoadComments();
}

async function EditComment(id) {
    let res = await fetch(`${COMMENT_API}/${id}`);
    let c = await res.json();
    document.getElementById("comment_id").value = c.id;
    document.getElementById("comment_text").value = c.text;
    document.getElementById("comment_postId").value = c.postId;
}

async function DeleteComment(id) {
    if (confirm("Xóa vĩnh viễn comment này?")) {
        await fetch(`${COMMENT_API}/${id}`, { method: "DELETE" });
        LoadComments();
    }
}

// Khởi tạo
LoadPosts();
LoadComments();