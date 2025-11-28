// ===== DỮ LIỆU CÂU HỎI – THAY ĐƯỢC BẰNG ẢNH CỦA BẠN =====
const quizData = [
    {
        image: "images/bai_dai.jpg",
        options: ["Bãi Dài", "Dinh Cậu", "Hòn Thơm", "Bãi Sao"],
        answer: "Bãi Dài"
    },
    {
        image: "images/goi_ca_trich.jpg",
        options: ["Nhum nướng", "Gỏi cá trích", "Bún kèn", "Bánh canh"],
        answer: "Gỏi cá trích"
    },
    {
        image: "images/lang_nghe_ngoc_trai.jpg",
        options: ["Làng chài Hàm Ninh", "Làng nghề nước mắm", "Làng nghề làm ngọc trai", "Làng gốm"],
        answer: "Làng nghề làm ngọc trai"
    },
    {
        image: "images/dinh_cau.jpg",
        options: ["Dinh Cậu", "Nhà tù Phú Quốc", "Chợ đêm Phú Quốc", "Hòn Thơm"],
        answer: "Dinh Cậu"
    }
];

let currentQuiz = 0;
let startTime;
let timerInterval;
let playerName = "Người chơi";

// Lấy các phần tử
const quizImage = document.getElementById('quiz-image');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const timeDisplay = document.getElementById('time');
const rankingList = document.getElementById('ranking-list');
const currentQSpan = document.getElementById('current-question');
const totalQSpan = document.getElementById('total-question');

// ===== BẮT ĐẦU TRÒ CHƠI =====
function startQuiz() {
    totalQSpan.textContent = quizData.length.toString();
    currentQuiz = 0;
    startTime = Date.now();
    timeDisplay.textContent = "0";

    // Xóa timer cũ nếu có
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);

    displayQuestion();
}

function updateTimer() {
    let elapsed = Math.floor((Date.now() - startTime) / 1000);
    timeDisplay.textContent = elapsed.toString();
}

function displayQuestion() {
    const quiz = quizData[currentQuiz];
    quizImage.src = quiz.image;
    optionsContainer.innerHTML = '';
    currentQSpan.textContent = (currentQuiz + 1).toString();

    quiz.options.forEach(option => {
        const btn = document.createElement('button');
        btn.textContent = option;
        btn.onclick = () => checkAnswer(option, btn);
        optionsContainer.appendChild(btn);
    });
}

// Khi chọn đáp án
function checkAnswer(selected, buttonEl) {
    const quiz = quizData[currentQuiz];
    const buttons = optionsContainer.querySelectorAll('button');

    // Khóa các nút sau khi chọn
    buttons.forEach(btn => btn.disabled = true);

    if (selected === quiz.answer) {
        buttonEl.style.border = "2px solid green";
        alert('Chính xác!');
    } else {
        buttonEl.style.border = "2px solid black";
        alert('Sai rồi! Đáp án đúng là: ' + quiz.answer);
    }
}

// Nút câu tiếp theo
nextBtn.addEventListener('click', () => {
    currentQuiz++;
    if (currentQuiz < quizData.length) {
        displayQuestion();
} else {
        clearInterval(timerInterval);
        const finalTime = parseInt(timeDisplay.textContent);
        alert('Hoàn tất! Thời gian: ' + finalTime + ' giây');
        addToRanking(playerName, finalTime);
        renderRanking();
    }
});

// ===== BẢNG XẾP HẠNG THỜI GIAN (LOCALSTORAGE) =====
function loadRanking() {
    const saved = localStorage.getItem('pq_ranking');
    let ranking = [];
    if (saved) {
        try {
            ranking = JSON.parse(saved);
        } catch (e) {
            ranking = [];
        }
    }
    return ranking;
}

function saveRanking(ranking) {
    localStorage.setItem('pq_ranking', JSON.stringify(ranking));
}

function addToRanking(name, time) {
    const ranking = loadRanking();
    ranking.push({ name, time });
    // Sắp xếp tăng dần theo thời gian (nhanh nhất lên trên)
    ranking.sort((a, b) => a.time - b.time);
    // Giữ top 10
    if (ranking.length > 10) ranking.length = 10;
    saveRanking(ranking);
}

function renderRanking() {
    const ranking = loadRanking();
    rankingList.innerHTML = '';
    ranking.forEach((item, index) => {
        const li = document.createElement('li');
        li.textContent = `${index + 1}. ${item.name} – ${item.time} giây`;
        rankingList.appendChild(li);
    });
}

// ===== PHẢN HỒI – CÓ LƯU LOCALSTORAGE & XÓA =====
const feedbackForm = document.getElementById('feedback-form');
const feedbacksList = document.getElementById('feedbacks');

function loadFeedbacks() {
    const saved = localStorage.getItem('pq_feedbacks');
    let feedbacks = [];
    if (saved) {
        try {
            feedbacks = JSON.parse(saved);
        } catch (e) {
            feedbacks = [];
        }
    }
    return feedbacks;
}

function saveFeedbacks(feedbacks) {
    localStorage.setItem('pq_feedbacks', JSON.stringify(feedbacks));
}

function renderFeedbacks() {
    const feedbacks = loadFeedbacks();
    feedbacksList.innerHTML = '';

    feedbacks.forEach((fb, index) => {
        const li = document.createElement('li');

        const textDiv = document.createElement('div');
        textDiv.className = 'feedback-text';
        textDiv.innerHTML = `<strong>${fb.name}</strong> - <span class="feedback-topic">${fb.topic}</span><br>${fb.message}`;

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Xóa';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteFeedback(index);

        li.appendChild(textDiv);
        li.appendChild(deleteBtn);
        feedbacksList.appendChild(li);
    });
}

function deleteFeedback(index) {
    const feedbacks = loadFeedbacks();
    feedbacks.splice(index, 1);
    saveFeedbacks(feedbacks);
    renderFeedbacks();
}

if (feedbackForm) {
    feedbackForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
const topic = document.getElementById('topic').value;
        const message = document.getElementById('message').value.trim();

        if (!name || !topic || !message) {
            alert('Vui lòng điền đầy đủ thông tin và chọn chủ đề!');
            return;
        }

        const feedbacks = loadFeedbacks();
        feedbacks.push({ name, topic, message });
        saveFeedbacks(feedbacks);

        renderFeedbacks();
        feedbackForm.reset();
    });
}

// ===== KHI TẢI TRANG GAME =====
window.onload = function() {
    renderRanking();
    renderFeedbacks();
    startQuiz();
};