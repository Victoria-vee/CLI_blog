const fs = require("fs");
const path = require("path");
const readline = require("readline");

// File path
const DATABASE_PATH = path.join(__dirname, "database.json");


// Setup readline
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Load posts
function loadPosts() {
    if (!fs.existsSync(DATABASE_PATH)) return [];
    const data = fs.readFileSync(DATABASE_PATH, "utf-8");
    return JSON.parse(data || "[]");
}

// Save posts
function savePosts(posts) {
    fs.writeFileSync(DATABASE_PATH, JSON.stringify(posts, null, 2));
}

// Ask question helper
function ask(question) {
    return new Promise(resolve => rl.question(question, answer => resolve(answer)));
}

// Create post
async function createPost() {
    const title = await ask("Enter title: ");
    const content = await ask("Enter content: ");

    const posts = loadPosts();

    const newPost = {
        id: Math.random().toString(36).substring(2, 6),
        title,
        content,
        createdAt: new Date().toLocaleString()
    };

    posts.push(newPost);
    savePosts(posts);

    console.log("Post created!");
}

// View posts
function viewPosts() {
    const posts = loadPosts();

    if (posts.length === 0) {
        console.log("No posts yet.");
        return;
    }

    console.log("All Posts:");
    posts.forEach(post => {
        console.log(`ID: ${post.id} | Title: ${post.title}`);
    });

}

// Read post
async function readPost(argId) {
    const id = argId || await ask("Enter post ID: ");
    const posts = loadPosts();

    const post = posts.find(p => p.id === id);

    if (!post) {
        console.log("Post not found.");
        return;
    }

    console.log("Post:");
    console.log(`Title: ${post.title}`);
    console.log(`Date: ${post.createdAt}`);
    console.log(`Content:\n${post.content}`);
}

// Delete post
async function deletePost(argId) {
    const id = argId || await ask("Enter post ID to delete: ");
    let posts = loadPosts();

    const filtered = posts.filter(p => p.id !== id);

    if (filtered.length === posts.length) {
        console.log("Post not found.");
        return;
    }

    savePosts(filtered);
    console.log("Post deleted!");
}

async function main() {
    const command = process.argv[2];
    const argument = process.argv[3];

    if (!command) {
        console.log("Usage: node index.js <create|view|read|delete> [postId]");
        rl.close();
        return;
    }

    switch (command) {
        case "create":
            await createPost();
            break;
        case "view":
            viewPosts();
            break;
        case "read":
            await readPost(argument);
            break;
        case "delete":
            await deletePost(argument);
            break;
        case "exit":
            console.log("Goodbye!");
            break;
        default:
            console.log("Usage: node index.js <create|view|read|delete|exit> [postId]");
    }

    rl.close();
}

main();