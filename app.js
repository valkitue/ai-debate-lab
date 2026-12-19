
const STORAGE_KEY = "ai-debate-lab-v1";

const topicInput = document.getElementById("debate-topic");
const statusElement = document.getElementById("debate-status");
const messagesElement = document.getElementById("messages");
const senderSelect = document.getElementById("sender");
const messageInput = document.getElementById("message-input");

const newDebateButton = document.getElementById("new-debate");
const sendButton = document.getElementById("send-message");

let debates = [];
let currentDebateId = null;

// Charger les débats sauvegardés
function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            debates = JSON.parse(saved);

            if (!Array.isArray(debates)) {
                debates = [];
            }
        }
    } catch (error) {
        console.error("Erreur de chargement :", error);
        debates = [];
    }

    if (debates.length > 0) {
        currentDebateId = debates[0].id;
        renderDebate();
    }
}

// Sauvegarder automatiquement
function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(debates)
        );
    } catch (error) {
        alert("Impossible de sauvegarder les données sur cet appareil.");
        console.error(error);
    }
}

// Récupérer le débat actuel
function getCurrentDebate() {
    return debates.find(
        debate => debate.id === currentDebateId
    );
}

// Créer un nouveau débat
function createDebate() {
    const topic = topicInput.value.trim();

    if (!topic) {
        alert("Veuillez écrire un sujet avant de commencer.");
        topicInput.focus();
        return;
    }

    const debate = {
        id: Date.now().toString(),
        topic: topic,
        createdAt: new Date().toISOString(),
        messages: []
    };

    debates.unshift(debate);
    currentDebateId = debate.id;

    saveData();
    renderDebate();

    topicInput.value = "";
    messageInput.focus();
}

// Ajouter un message
function sendMessage() {
    const debate = getCurrentDebate();
    const content = messageInput.value.trim();

    if (!debate) {
        alert("Veuillez d'abord créer un débat.");
        return;
    }

    if (!content) {
        alert("Votre message est vide.");
        return;
    }

    const sender = senderSelect.value;

    debate.messages.push({
        id: Date.now().toString() + Math.random(),
        sender: sender,
        content: content,
        createdAt: new Date().toISOString()
    });

    saveData();
    renderDebate();

    messageInput.value = "";
    messageInput.focus();
}

// Afficher les messages
function renderDebate() {
    const debate = getCurrentDebate();

    if (!debate) {
        statusElement.textContent =
            "En attente d'un nouveau débat";

        messagesElement.replaceChildren();

        const welcome = document.createElement("p");
        welcome.className = "welcome";
        welcome.textContent =
            "Bienvenue dans AI Debate Lab. Créez un débat pour commencer.";

        messagesElement.appendChild(welcome);
        return;
    }

    statusElement.textContent =
        "Débat actif : " + debate.topic;

    messagesElement.replaceChildren();

    if (debate.messages.length === 0) {
        const empty = document.createElement("p");
        empty.className = "welcome";
        empty.textContent =
            "Le débat est créé. Vous pouvez commencer à échanger.";
        messagesElement.appendChild(empty);
        return;
    }

    debate.messages.forEach(message => {
        const card = document.createElement("article");
        card.className = "message " + message.sender;

        const names = {
            user: "Vous",
            chatgpt: "ChatGPT",
            claude: "Claude"
        };

        const title = document.createElement("strong");
        title.textContent = names[message.sender] || "Participant";

        const content = document.createElement("p");
        content.textContent = message.content;

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.textContent = "Copier le message";

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(message.content);
                copyButton.textContent = "Copié !";
            } catch (error) {
                const temporary = document.createElement("textarea");
                temporary.value = message.content;
                document.body.appendChild(temporary);
                temporary.select();

                const copied = document.execCommand("copy");
                temporary.remove();

                copyButton.textContent = copied
                    ? "Copié !"
                    : "Copie impossible";
            }
        });

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(copyButton);

        messagesElement.appendChild(card);
    });

    messagesElement.scrollTop = messagesElement.scrollHeight;
}

// Événements
newDebateButton.addEventListener(
    "click",
    createDebate
);

sendButton.addEventListener(
    "click",
    sendMessage
);

messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

// Initialisation
loadData();
