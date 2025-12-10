let flashcards = JSON.parse(localStorage.getItem("flashcards")) || [];
let classes = JSON.parse(localStorage.getItem("classes")) || [];

let currentIndex = 0;
let showingAnswer = false;
let filteredCards = flashcards;

// --- DOM ---
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");
const addBtn = document.getElementById("addCard");
const cardView = document.getElementById("card");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const flipBtn = document.getElementById("flipBtn");
const deleteBtn = document.getElementById("deleteBtn");

const classSelect = document.getElementById("classSelect");
const newClassInput = document.getElementById("newClassInput");
const filterClass = document.getElementById("filterClass");

const correctBtn = document.getElementById("correctBtn");
const incorrectBtn = document.getElementById("incorrectBtn");

const resetStatsBtn = document.getElementById("resetStatsBtn");

const deleteClassSelect = document.getElementById("deleteClassSelect");
const deleteClassBtn = document.getElementById("deleteClassBtn");

// --- Guardar datos ---
function saveFlashcards() {
    localStorage.setItem("flashcards", JSON.stringify(flashcards));
}

function saveClasses() {
    localStorage.setItem("classes", JSON.stringify(classes));
}

// --- Mostrar clases en los selects ---
function updateClassOptions() {
    classSelect.innerHTML = '<option value="">-- Seleccionar clase --</option>';
    filterClass.innerHTML = '<option value="all">Todas las clases</option>';

    classes.forEach(cl => {
        const opt1 = document.createElement("option");
        opt1.value = cl;
        opt1.textContent = cl;
        classSelect.appendChild(opt1);

        const opt2 = document.createElement("option");
        opt2.value = cl;
        opt2.textContent = cl;
        filterClass.appendChild(opt2);
    });

    // --- llenar select de borrar clases ---
    deleteClassSelect.innerHTML = '<option value="">-- Seleccionar clase --</option>';
    classes.forEach(cl => {
        const opt = document.createElement("option");
        opt.value = cl;
        opt.textContent = cl;
        deleteClassSelect.appendChild(opt);
    });
}

// --- Filtrar tarjetas por clase ---
function applyFilter() {
    const selected = filterClass.value;

    if (selected === "all") {
        filteredCards = flashcards;
    } else {
        filteredCards = flashcards.filter(c => c.class === selected);
    }

    currentIndex = 0;
    showingAnswer = false;
    showCard();
}

filterClass.addEventListener("change", applyFilter);

// --- Mostrar tarjeta ---
function showCard() {
    if (filteredCards.length === 0) {
        cardView.textContent = "No hay tarjetas en esta clase";
        updateStats();
        return;
    }

    const card = filteredCards[currentIndex];
    cardView.textContent = showingAnswer ? card.answer : card.question;
    updateStats();
}

// --- Crear nueva tarjeta ---
addBtn.addEventListener("click", () => {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();
    const selectedClass = classSelect.value.trim();
    const newClass = newClassInput.value.trim();

    if (question === "" || answer === "") {
        alert("Debes escribir una pregunta y una respuesta.");
        return;
    }

    let finalClass = selectedClass;

    if (newClass !== "") {
        if (!classes.includes(newClass)) {
            classes.push(newClass);
            saveClasses();
            updateClassOptions();
        }
        finalClass = newClass;
    }

    if (finalClass === "") {
        alert("Selecciona o crea una clase.");
        return;
    }

    flashcards.push({
        question,
        answer,
        class: finalClass,
        correct: 0,
        incorrect: 0
    });

    saveFlashcards();

    questionInput.value = "";
    answerInput.value = "";
    newClassInput.value = "";

    applyFilter();
    alert("Tarjeta agregada!");
});

// --- Actualizar estadísticas ---
function updateStats() {
    if (filteredCards.length === 0) {
        document.getElementById("statsCorrect").textContent = 0;
        document.getElementById("statsIncorrect").textContent = 0;
        return;
    }

    const card = filteredCards[currentIndex];
    document.getElementById("statsCorrect").textContent = card.correct;
    document.getElementById("statsIncorrect").textContent = card.incorrect;
}

// --- Navegación ---
prevBtn.addEventListener("click", () => {
    if (filteredCards.length === 0) return;
    currentIndex = (currentIndex - 1 + filteredCards.length) % filteredCards.length;
    showingAnswer = false;
    showCard();
});

nextBtn.addEventListener("click", () => {
    if (filteredCards.length === 0) return;
    currentIndex = (currentIndex + 1) % filteredCards.length;
    showingAnswer = false;
    showCard();
});

flipBtn.addEventListener("click", () => {
    if (filteredCards.length === 0) return;
    showingAnswer = !showingAnswer;
    showCard();
});

// --- Eliminar tarjeta ---
deleteBtn.addEventListener("click", () => {
    if (filteredCards.length === 0) return;

    const confirmDelete = confirm("¿Seguro que deseas eliminar esta tarjeta?");
    if (!confirmDelete) return;

    const cardToDelete = filteredCards[currentIndex];
    flashcards = flashcards.filter(c => c !== cardToDelete);

    saveFlashcards();
    applyFilter();
});

// --- Marcar Correcta ---
function markCorrect() {
    if (filteredCards.length === 0) return;

    const card = filteredCards[currentIndex];
    card.correct++;

    saveFlashcards();
    applyFilter();
}

// --- Marcar Incorrecta ---
function markIncorrect() {
    if (filteredCards.length === 0) return;

    const card = filteredCards[currentIndex];
    card.incorrect++;

    saveFlashcards();
    applyFilter();
}

correctBtn.addEventListener("click", markCorrect);
incorrectBtn.addEventListener("click", markIncorrect);

// --- Reiniciar estadísticas ---
function resetStats() {
    if (filteredCards.length === 0) return;

    const card = filteredCards[currentIndex];
    card.correct = 0;
    card.incorrect = 0;

    saveFlashcards();
    applyFilter();
}

resetStatsBtn.addEventListener("click", resetStats);

// --- Eliminar clase completa ---
function deleteClass() {
    const classToDelete = deleteClassSelect.value;

    if (classToDelete === "") {
        alert("Selecciona una clase para eliminar.");
        return;
    }

    const confirmDelete = confirm(
        `¿Seguro que deseas eliminar la clase "${classToDelete}" y todas sus tarjetas asociadas?`
    );
    if (!confirmDelete) return;

    // eliminar la clase del listado
    classes = classes.filter(cl => cl !== classToDelete);
    saveClasses();

    // eliminar tarjetas asociadas
    flashcards = flashcards.filter(c => c.class !== classToDelete);
    saveFlashcards();

    updateClassOptions();
    applyFilter();

    alert(`Clase "${classToDelete}" eliminada.`);
}

deleteClassBtn.addEventListener("click", deleteClass);

// --- Inicializar ---
updateClassOptions();
applyFilter();
