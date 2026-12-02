const compactComment = document.getElementById("situation");

function resizeComment() {
    compactComment.style.height = "auto";
    compactComment.style.height =
        Math.min(180, Math.max(44, compactComment.scrollHeight + 2)) + "px";
}

compactComment.addEventListener("input", resizeComment);

moodForm.addEventListener("reset", () => {
    queueMicrotask(resizeComment);
});

resizeComment();

const noteButton = document.getElementById("note-save");

function updateNoteButton() {
    noteButton.hidden = !compactComment.value.trim();
}

compactComment.addEventListener("input",updateNoteButton);

moodForm.addEventListener("reset",()=>{
    queueMicrotask(updateNoteButton);
});

updateNoteButton();

// Submit details with Enter
document.getElementById("situation")
    .addEventListener("keydown", e => {
        if (e.key !== "Enter" || e.shiftKey ||
            e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        if (e.repeat) return;

        const field = e.currentTarget;
        const form = field.closest("form");
        const mood = form.querySelector(
            'input[name="emotion"]:checked'
        );
        const button = mood
            ? form.querySelector('button[type="submit"]')
            : document.getElementById("note-save");

        if (button && !button.disabled &&
            (mood || field.value.trim())) {
            button.click();
        }
    });
