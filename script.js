// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBCq6Uozd-i2-KUFAAU4WlgtNNxFpc1Xxw",
    authDomain: "owllain.firebaseapp.com",
    projectId: "owllain",
    storageBucket: "owllain.firebasestorage.app",
    messagingSenderId: "1080538746787",
    appId: "1:1080538746787:web:f224ffbd7aee3d65209416",
    measurementId: "G-K55B30RVPE"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Authentication Variables
let currentUser = null;
let isAuthenticated = false;

// Authentication State Observer
auth.onAuthStateChanged((user) => {
    if (user) {
        currentUser = user;
        isAuthenticated = true;
        console.log('User signed in:', user.email);
        
        // Load user data from Firestore
        loadUserData();
        
        // Show main app, hide auth pages
        showMainApp();
        
        // Update profile page if visible
        updateProfilePage();
        
    } else {
        currentUser = null;
        isAuthenticated = false;
        console.log('User signed out');
        
        // Show login page
        showAuthPage();
    }
});

// Global Variables
let audioContext;
let isPlaying = false;
let oscillators = [];
let currentDate = new Date();
let moodData = JSON.parse(localStorage.getItem('moodData') || '{}');
let journalData = JSON.parse(localStorage.getItem('journalData') || '{}');
let sleepData = JSON.parse(localStorage.getItem('sleepData') || '{}');
let currentStreak = 0;
let currentPersonality = 'wise';
let meditationTimer = null;
let meditationTime = 300;
let currentTime = 300;
let isTimerRunning = false;

// AI & Gamification Variables
let userLevel = parseInt(localStorage.getItem('userLevel') || '1');
let userXP = parseInt(localStorage.getItem('userXP') || '0');
let owlainEvolution = localStorage.getItem('owlainEvolution') || 'baby';
let achievements = JSON.parse(localStorage.getItem('achievements') || '{}');
let wellnessScore = 0;
let aiInsights = JSON.parse(localStorage.getItem('aiInsights') || '{}');

// Journal prompts
const journalPrompts = [
    "What made you smile today, even if just for a moment?",
    "Describe a person who made your day better. How did they do it?",
    "What's one thing you're grateful for right now?",
    "If today had a color, what would it be and why?",
    "What's one small victory you achieved today?",
    "What would you tell your past self about today?",
    "Describe the most peaceful moment of your day.",
    "What's one thing you learned about yourself today?",
    "If you could bottle up one feeling from today, which would it be?",
    "What's one way you showed kindness today (to yourself or others)?"
];

// Owlain personality responses
const owlainResponses = {
    wise: {
        calm: [
            "Ah, I sense great wisdom in your tranquility today. What ancient secret did you discover within yourself?",
            "Your peaceful energy reminds me of still forest waters. What reflection do you see in your calm mind?",
            "Like the moon's gentle glow, your serenity illuminates the darkness. What brought you this inner light?"
        ],
        stressed: [
            "Even the mightiest oak bends in the storm, dear one. What winds are testing your strength today?",
            "I see the weight of the world in your eyes. Remember, even mountains were once moved by patient waters.",
            "Stress is but a teacher in disguise. What lesson is it trying to share with you?"
        ],
        happy: [
            "Your joy sparkles like starlight! What constellation of moments created this beautiful happiness?",
            "Happiness is the soul's way of singing. What melody is your heart playing today?",
            "I see sunshine dancing in your spirit. What golden moment lit up your world?"
        ],
        sad: [
            "Sadness, like rain, nourishes the seeds of growth within us. What might bloom from today's tears?",
            "Even in the deepest night, stars still shine. What small light can you hold onto?",
            "Your heart is brave for feeling so deeply. What would comfort your tender soul right now?"
        ]
    },
    playful: {
        calm: [
            "Woohoo! You're as chill as a cucumber wearing sunglasses! 😎 What's your secret superpower today?",
            "You're radiating such zen vibes, I might need sunglasses! ✨ What made you this wonderfully peaceful?",
            "Calm level: Master Yoda! 🧘‍♀️ Teach me your ways, wise human!"
        ],
        stressed: [
            "Whoa there, speedy! Let's hit the brakes and take a breather! 🚗💨 What's got your engine revving?",
            "Stress alert! Time for some Owlain magic! ✨ Let's turn that frown upside down together!",
            "I see those worry clouds! ☁️ Want to blow them away with some silly breathing exercises?"
        ],
        happy: [
            "YAAAAY! Your happiness is so contagious, I'm doing a happy dance! 💃🕺 What's the celebration about?",
            "You're glowing brighter than a disco ball! ✨🕺 Share the sparkly details with me!",
            "Happy human alert! 🚨�� Your joy is making my feathers all fluffy with excitement!"
        ],
        sad: [
            "Aww, sending you the biggest, fluffiest owl hug! 🤗 What would make your heart feel lighter?",
            "Even superheroes have tough days! 🦸‍♀️ You're still amazing, just having a cloudy moment.",
            "Sadness is like a temporary rain cloud ☔ - it'll pass, and we'll see rainbows again! 🌈"
        ]
    },
    gentle: {
        calm: [
            "Your peaceful presence feels like a warm, gentle breeze. What brought you to this beautiful place of serenity?",
            "I can feel the soft rhythm of your calm heart. What gentle moments filled your day with peace?",
            "Like a flower blooming in morning light, your tranquility is beautiful. What nurtured this inner garden?"
        ],
        stressed: [
            "I can sense the tension you're carrying, dear one. Let me sit with you in this difficult moment.",
            "Your stress is heard and acknowledged. What gentle care does your heart need right now?",
            "Like a lighthouse in stormy seas, I'm here to guide you to calmer waters. What's troubling your spirit?"
        ],
        happy: [
            "Your happiness glows like candlelight, warm and inviting. What lit this beautiful flame in your heart?",
            "I can feel your joy like sunshine on my feathers. What wonderful moments blessed your day?",
            "Your smile reaches all the way to your eyes. What precious gift brought you this happiness?"
        ],
        sad: [
            "I see the tender ache in your heart, and I'm here to hold space for your feelings.",
            "Your sadness is welcome here, dear one. What would bring a small measure of comfort to your soul?",
            "Like a gentle rain that helps flowers grow, your tears have purpose too. What do you need right now?"
        ]
    }
};

// AI & Gamification System
const achievementDefinitions = {
    'first_mood': { name: 'First Steps', description: 'Track your first mood', xp: 50, icon: '🌟' },
    'week_warrior': { name: '7-Day Warrior', description: 'Track moods for 7 days', xp: 100, icon: '🏆' },
    'meditation_master': { name: 'Zen Master', description: 'Complete 10 meditation sessions', xp: 200, icon: '🧘‍♀️' },
    'journal_writer': { name: 'Story Teller', description: 'Write 5 journal entries', xp: 150, icon: '📖' },
    'mood_streak': { name: 'Consistent Tracker', description: 'Maintain 3-day mood tracking streak', xp: 175, icon: '📈' },
    'happy_week': { name: 'Joy Bringer', description: 'Be happy 5 days this week', xp: 125, icon: '😊' },
    'sleep_champion': { name: 'Dream Guardian', description: 'Log sleep for 7 days', xp: 100, icon: '😴' },
    'level_up': { name: 'Evolution Master', description: 'Reach level 5', xp: 300, icon: '🚀' }
};

// XP and Leveling System
function gainXP(activity, amount) {
    userXP += amount;
    localStorage.setItem('userXP', userXP.toString());
    
    console.log(`Gained ${amount} XP from ${activity}! Total: ${userXP}`);
    
    checkLevelUp();
    evolveOwlain();
    showXPAnimation(amount);
    checkAchievements();
}

function checkLevelUp() {
    const newLevel = Math.floor(userXP / 100) + 1;
    
    if (newLevel > userLevel) {
        userLevel = newLevel;
        localStorage.setItem('userLevel', userLevel.toString());
        
        showLevelUpAnimation();
        
        if (userLevel === 5) {
            unlockAchievement('level_up');
        }
    }
}

function evolveOwlain() {
    let newEvolution = owlainEvolution;
    
    if (userLevel >= 10) newEvolution = 'wise';
    else if (userLevel >= 7) newEvolution = 'adult';
    else if (userLevel >= 4) newEvolution = 'teen';
    else newEvolution = 'baby';
    
    if (newEvolution !== owlainEvolution) {
        owlainEvolution = newEvolution;
        localStorage.setItem('owlainEvolution', owlainEvolution);
        showEvolutionAnimation();
    }
}
function showXPAnimation(amount) {
    const owlain = document.getElementById('owlain');
    if (!owlain) return;
    
    const xpElement = document.createElement('div');
    xpElement.textContent = `+${amount} XP`;
    xpElement.style.cssText = `
        position: absolute;
        color: #4facfe;
        font-weight: bold;
        font-size: 1.2rem;
        pointer-events: none;
        animation: xpFloat 2s ease-out forwards;
        z-index: 1000;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes xpFloat {
            0% { opacity: 1; transform: translateY(0px) scale(1); }
            100% { opacity: 0; transform: translateY(-50px) scale(1.2); }
        }
    `;
    document.head.appendChild(style);
    
    owlain.parentElement.appendChild(xpElement);
    setTimeout(() => xpElement.remove(), 2000);
}

function showLevelUpAnimation() {
    const messageElement = document.getElementById('owlainMessage');
    if (messageElement) {
        messageElement.textContent = `🎉 Level Up! You're now level ${userLevel}! Owlain is so proud! ✨`;
        messageElement.style.background = 'linear-gradient(135deg, #FF6B6B, #4ECDC4)';
        
        setTimeout(() => {
            messageElement.style.background = 'rgba(255, 255, 255, 0.1)';
        }, 3000);
    }
}

function showEvolutionAnimation() {
    const messageElement = document.getElementById('owlainMessage');
    if (messageElement) {
        const evolutionMessages = {
            teen: "🌱 Owlain is growing up! Your companion is now a wise teenager!",
            adult: "🦉 Amazing! Owlain has evolved into a mature adult owl!",
            wise: "✨ Incredible! Owlain has reached ultimate wisdom! You're both masters now!"
        };
        
        messageElement.textContent = evolutionMessages[owlainEvolution] || "Owlain is evolving!";
        messageElement.style.background = 'linear-gradient(135deg, #f093fb, #f5576c)';
        
        setTimeout(() => {
            messageElement.style.background = 'rgba(255, 255, 255, 0.1)';
        }, 4000);
    }
}

// Achievement System
function unlockAchievement(achievementId) {
    if (achievements[achievementId]) return; // Already unlocked
    
    const achievement = achievementDefinitions[achievementId];
    if (!achievement) return;
    
    achievements[achievementId] = {
        unlockedAt: new Date().toISOString(),
        ...achievement
    };
    
    localStorage.setItem('achievements', JSON.stringify(achievements));
    
    showAchievementNotification(achievement);
    gainXP('achievement', achievement.xp);
}

function showAchievementNotification(achievement) {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #00f2fe, #4facfe);
            color: white;
            padding: 20px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideIn 0.5s ease-out;
            max-width: 300px;
        ">
            <div style="font-size: 2rem; text-align: center; margin-bottom: 10px;">
                ${achievement.icon}
            </div>
            <div style="font-weight: bold; margin-bottom: 5px;">
                Achievement Unlocked!
            </div>
            <div style="font-size: 1.1rem; margin-bottom: 5px;">
                ${achievement.name}
            </div>
            <div style="font-size: 0.9rem; opacity: 0.9;">
                ${achievement.description}
            </div>
            <div style="font-size: 0.8rem; margin-top: 10px; text-align: center;">
                +${achievement.xp} XP
            </div>
        </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.5s ease-out reverse';
        setTimeout(() => notification.remove(), 500);
    }, 4000);
}

function checkAchievements() {
    // First mood achievement
    if (Object.keys(moodData).length >= 1) {
        unlockAchievement('first_mood');
    }
    
    // Week warrior achievement
    if (Object.keys(moodData).length >= 7) {
        unlockAchievement('week_warrior');
    }
    
    // Journal writer achievement
    if (Object.keys(journalData).length >= 5) {
        unlockAchievement('journal_writer');
    }
    
    // Mood tracking streak achievement
    if (currentStreak >= 3) {
        unlockAchievement('mood_streak');
    }
    
    // Happy week achievement
    const thisWeekHappy = Object.values(moodData).slice(-7).filter(mood => mood === 'happy').length;
    if (thisWeekHappy >= 5) {
        unlockAchievement('happy_week');
    }
    
    // Sleep champion achievement
    if (Object.keys(sleepData).length >= 7) {
        unlockAchievement('sleep_champion');
    }
}

// AI Insights System
function generateAIInsights() {
    const patterns = analyzeMoodPatterns();
    const predictions = predictMoodTrends();
    const correlations = analyzeCorrelations();
    
    const insights = {
        weeklyPattern: patterns.weekly,
        riskDays: predictions.highRisk,
        triggers: patterns.triggers,
        recommendations: generatePersonalizedTips(),
        wellnessScore: calculateWellnessScore(),
        correlations: correlations,
        generatedAt: new Date().toISOString()
    };
    
    aiInsights = insights;
    localStorage.setItem('aiInsights', JSON.stringify(aiInsights));
    
    return insights;
}

function analyzeMoodPatterns() {
    const moods = Object.entries(moodData);
    if (moods.length < 7) return { weekly: [], triggers: [] };
    
    // Analyze weekly patterns
    const weeklyPattern = [0, 0, 0, 0, 0, 0, 0]; // Sun-Sat
    const moodCounts = { calm: 0, happy: 0, stressed: 0, sad: 0 };
    
    moods.forEach(([dateKey, mood]) => {
        const [year, month, day] = dateKey.split('-').map(Number);
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        
        weeklyPattern[dayOfWeek]++;
        moodCounts[mood]++;
    });
    
    // Identify potential triggers
    const triggers = [];
    if (weeklyPattern[1] > weeklyPattern[5]) triggers.push('Monday Blues');
    if (moodCounts.stressed > moodCounts.calm) triggers.push('High Stress Levels');
    
    return { weekly: weeklyPattern, triggers };
}

function predictMoodTrends() {
    const recentMoods = Object.entries(moodData).slice(-14); // Last 2 weeks
    if (recentMoods.length < 7) return { highRisk: [] };
    
    const stressCount = recentMoods.filter(([_, mood]) => mood === 'stressed').length;
    const sadCount = recentMoods.filter(([_, mood]) => mood === 'sad').length;
    
    const riskScore = (stressCount + sadCount) / recentMoods.length;
    
    return {
        highRisk: riskScore > 0.5 ? ['Tomorrow', 'This Weekend'] : [],
        riskScore: riskScore
    };
}

function analyzeCorrelations() {
    const correlations = {};
    
    // Sleep vs Mood correlation
    const sleepMoodPairs = [];
    Object.keys(sleepData).forEach(dateKey => {
        if (moodData[dateKey] && sleepData[dateKey]) {
            const sleepQuality = sleepData[dateKey].quality;
            const moodScore = { calm: 4, happy: 4, stressed: 1, sad: 1 }[moodData[dateKey]];
            sleepMoodPairs.push([sleepQuality, moodScore]);
        }
    });
    
    if (sleepMoodPairs.length > 3) {
        const correlation = calculateCorrelation(sleepMoodPairs);
        correlations.sleepMood = correlation;
    }
    
    return correlations;
}

function calculateCorrelation(pairs) {
    if (pairs.length < 2) return 0;
    
    const n = pairs.length;
    const sumX = pairs.reduce((sum, [x, y]) => sum + x, 0);
    const sumY = pairs.reduce((sum, [x, y]) => sum + y, 0);
    const sumXY = pairs.reduce((sum, [x, y]) => sum + x * y, 0);
    const sumX2 = pairs.reduce((sum, [x, y]) => sum + x * x, 0);
    const sumY2 = pairs.reduce((sum, [x, y]) => sum + y * y, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
}

function generatePersonalizedTips() {
    const insights = [];
    const recentMoods = Object.values(moodData).slice(-7);
    
    if (recentMoods.filter(m => m === 'stressed').length > 3) {
        insights.push("Try the 4-7-8 breathing technique when feeling stressed");
        insights.push("Consider a 5-minute meditation break during stressful moments");
    }
    
    if (recentMoods.filter(m => m === 'sad').length > 2) {
        insights.push("Journaling about your feelings can help process emotions");
        insights.push("Reach out to a friend or loved one for support");
    }
    
    if (currentStreak > 0) {
        insights.push(`Amazing ${currentStreak}-day calm streak! Keep up the great work!`);
    }
    
    return insights.length > 0 ? insights : ["Keep tracking your moods to get personalized insights!"];
}

function calculateWellnessScore() {
    const factors = {
        moodStability: calculateMoodStability(),
        sleepQuality: getAverageSleepQuality(),
        journalFrequency: getJournalConsistency(),
        meditationStreak: Math.min(currentStreak / 7, 1),
        overallBalance: getOverallMoodBalance()
    };
    
    const score = Math.round(
        (factors.moodStability * 0.25) +
        (factors.sleepQuality * 0.2) +
        (factors.journalFrequency * 0.15) +
        (factors.meditationStreak * 0.2) +
        (factors.overallBalance * 0.2)
    );
    
    return Math.max(0, Math.min(100, score));
}

function calculateMoodStability() {
    const recentMoods = Object.values(moodData).slice(-14);
    if (recentMoods.length < 3) return 50;
    
    const stressedCount = recentMoods.filter(m => m === 'stressed').length;
    const sadCount = recentMoods.filter(m => m === 'sad').length;
    const negativeRatio = (stressedCount + sadCount) / recentMoods.length;
    
    return Math.round((1 - negativeRatio) * 100);
}

function getAverageSleepQuality() {
    const sleepQualities = Object.values(sleepData).map(s => s.quality);
    if (sleepQualities.length === 0) return 50;
    
    const average = sleepQualities.reduce((sum, q) => sum + q, 0) / sleepQualities.length;
    return Math.round((average / 10) * 100);
}

function getJournalConsistency() {
    const journalEntries = Object.keys(journalData).length;
    const daysTracked = Object.keys(moodData).length;
    
    if (daysTracked === 0) return 0;
    return Math.round((journalEntries / Math.max(daysTracked, 7)) * 100);
}

function getOverallMoodBalance() {
    const moods = Object.values(moodData);
    if (moods.length === 0) return 50;
    
    const positiveCount = moods.filter(m => m === 'calm' || m === 'happy').length;
    return Math.round((positiveCount / moods.length) * 100);
}

// Crisis Detection System
function detectCrisisSignals() {
    const recentMoods = Object.values(moodData).slice(-7);
    const recentJournals = Object.values(journalData).slice(-3);
    
    let riskScore = 0;
    
    // Mood-based risk factors
    const negativeCount = recentMoods.filter(m => m === 'stressed' || m === 'sad').length;
    if (negativeCount >= 5) riskScore += 0.4;
    if (negativeCount === 7) riskScore += 0.3;
    
    // Journal-based risk factors (simple keyword detection)
    const crisisKeywords = ['hopeless', 'worthless', 'can\'t cope', 'give up', 'end it all'];
    recentJournals.forEach(entry => {
        const lowerEntry = entry.toLowerCase();
        crisisKeywords.forEach(keyword => {
            if (lowerEntry.includes(keyword)) riskScore += 0.2;
        });
    });
    
    if (riskScore >= 0.7) {
        showSupportResources();
    }
    
    return riskScore;
}

function showSupportResources() {
    const supportMessage = `
        🤗 I notice you might be going through a tough time. Remember:
        
        • You're not alone - many people care about you
        • These feelings are temporary and will pass
        • Professional help is available 24/7
        
        Crisis Resources:
        • National Suicide Prevention Lifeline: 988
        • Crisis Text Line: Text HOME to 741741
        • International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/
        
        Would you like to talk to someone or try a breathing exercise together?
    `;
    
    const messageElement = document.getElementById('owlainMessage');
    if (messageElement) {
        messageElement.textContent = supportMessage;
        messageElement.style.background = 'rgba(231, 76, 60, 0.2)';
        messageElement.style.borderLeft = '4px solid #E74C3C';
    }
}

// Authentication Functions
function loginUser() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showError('loginError', 'Please enter both email and password');
        return;
    }
    
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log('Login successful:', userCredential.user.email);
            clearError('loginError');
        })
        .catch((error) => {
            console.error('Login error:', error);
            showError('loginError', getErrorMessage(error.code));
        });
}

function signupUser() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!name || !email || !password || !confirmPassword) {
        showError('signupError', 'Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        showError('signupError', 'Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        showError('signupError', 'Password must be at least 6 characters');
        return;
    }
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            return userCredential.user.updateProfile({
                displayName: name
            });
        })
        .then(() => {
            console.log('Signup successful');
            clearError('signupError');
        })
        .catch((error) => {
            console.error('Signup error:', error);
            showError('signupError', getErrorMessage(error.code));
        });
}

function signInWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    
    auth.signInWithPopup(provider)
        .then((result) => {
            console.log('Google sign-in successful:', result.user.email);
        })
        .catch((error) => {
            console.error('Google sign-in error:', error);
            showError('loginError', 'Google sign-in failed. Please try again.');
        });
}

function signOutUser() {
    auth.signOut()
        .then(() => {
            console.log('User signed out');
        })
        .catch((error) => {
            console.error('Sign out error:', error);
        });
}

function resetPassword() {
    const email = prompt('Enter your email address:');
    if (email) {
        auth.sendPasswordResetEmail(email)
            .then(() => {
                alert('Password reset email sent! Check your inbox.');
            })
            .catch((error) => {
                alert('Error: ' + getErrorMessage(error.code));
            });
    }
}

function showAuthPage() {
    navigateToPage('login-page');
}

function showMainApp() {
    navigateToPage('main-menu');
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

function getErrorMessage(errorCode) {
    switch (errorCode) {
        case 'auth/user-not-found':
            return 'No account found with this email address.';
        case 'auth/wrong-password':
            return 'Incorrect password. Please try again.';
        case 'auth/email-already-in-use':
            return 'An account with this email already exists.';
        case 'auth/weak-password':
            return 'Password is too weak. Please choose a stronger password.';
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please try again later.';
        default:
            return 'An error occurred. Please try again.';
    }
}

function loadUserData() {
    if (!currentUser) return;
    
    db.collection('users').doc(currentUser.uid).get()
        .then((doc) => {
            if (doc.exists) {
                const userData = doc.data();
                if (userData.moodData) {
                    moodData = { ...moodData, ...userData.moodData };
                    localStorage.setItem('moodData', JSON.stringify(moodData));
                }
                if (userData.journalData) {
                    journalData = { ...journalData, ...userData.journalData };
                    localStorage.setItem('journalData', JSON.stringify(journalData));
                }
            }
        })
        .catch((error) => {
            console.error('Error loading user data:', error);
        });
}

function syncData() {
    if (!currentUser) return;
    
    const userData = {
        moodData,
        journalData,
        sleepData,
        userLevel,
        userXP,
        achievements,
        lastSync: new Date().toISOString()
    };
    
    db.collection('users').doc(currentUser.uid).set(userData, { merge: true })
        .then(() => {
            alert('Data synced successfully! ☁️✨');
        })
        .catch((error) => {
            console.error('Error syncing data:', error);
            alert('Sync failed. Please try again.');
        });
}

function updateProfile() {
    const newName = prompt('Enter new display name:', currentUser.displayName || '');
    if (newName && newName !== currentUser.displayName) {
        currentUser.updateProfile({
            displayName: newName
        }).then(() => {
            alert('Profile updated successfully!');
            updateProfilePage();
        }).catch((error) => {
            alert('Error updating profile: ' + error.message);
        });
    }
}

function updateProfilePage() {
    if (!currentUser) return;
    
    const userNameElement = document.getElementById('userName');
    const userEmailElement = document.getElementById('userEmail');
    const joinDateElement = document.getElementById('joinDate');
    
    if (userNameElement) {
        userNameElement.textContent = currentUser.displayName || 'Owlain User';
    }
    if (userEmailElement) {
        userEmailElement.textContent = currentUser.email;
    }
    if (joinDateElement) {
        const joinDate = new Date(currentUser.metadata.creationTime);
        joinDateElement.textContent = joinDate.toLocaleDateString();
    }
}

// Initialize the app
function init() {
    console.log('Initializing Owlain app...');
    createStars();
    
    // Check authentication state first
    if (!currentUser) {
        showAuthPage();
    }
    
    setTimeout(() => {
        generateCalendar();
        updateStreakCount();
        updateAnalytics();
        loadJournalEntries();
        updateGoalProgress();
        loadSettings();
        checkAchievements();
        generateAIInsights();
        detectCrisisSignals();
        updateUserProgress();
    }, 100);
    startCalmMusic();
}

function updateUserProgress() {
    wellnessScore = calculateWellnessScore();
    
    // Update UI elements if they exist
    const levelElement = document.getElementById('userLevel');
    const xpElement = document.getElementById('userXP');
    const wellnessElement = document.getElementById('wellnessScore');
    const evolutionElement = document.getElementById('owlainEvolution');
    
    if (levelElement) levelElement.textContent = userLevel;
    if (xpElement) xpElement.textContent = userXP;
    if (wellnessElement) wellnessElement.textContent = wellnessScore;
    if (evolutionElement) evolutionElement.textContent = owlainEvolution;
}

// Navigation System
function navigateToPage(pageId) {
    console.log('Navigating to:', pageId);
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Update page-specific content with a small delay
        setTimeout(() => {
            if (pageId === 'calendar') {
                generateCalendar();
            } else if (pageId === 'analytics') {
                updateAnalytics();
            } else if (pageId === 'journal') {
                loadJournalEntries();
            } else if (pageId === 'goals') {
                updateGoalProgress();
            }
        }, 50);
    } else {
        console.error('Page not found:', pageId);
    }
}

// Create animated twinkling stars
function createStars() {
    const starsContainer = document.getElementById('stars');
    if (!starsContainer) return;
    
    starsContainer.innerHTML = ''; // Clear existing stars
    
    for (let i = 0; i < 150; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.width = star.style.height = Math.random() * 4 + 1 + 'px';
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.animationDuration = (Math.random() * 2 + 2) + 's';
        starsContainer.appendChild(star);
    }
}

// Pet Owlain interaction
function petOwlain() {
    const heart = document.getElementById('heart');
    const owlain = document.getElementById('owlain');
    
    if (heart && owlain) {
        // Show heart animation
        heart.style.opacity = '1';
        heart.style.transform = 'scale(1.2)';
        
        // Add bounce animation
        owlain.style.transform = 'scale(1.1)';
        
        // Random happy messages
        const happyMessages = [
            "Aww, thank you for the pets! You're the best! 💕",
            "That tickles! Hehe! 🤗",
            "More pets please! I love you too! ✨",
            "You're making my feathers all fluffy with joy! 🥰",
            "Best human ever! *happy owl noises* 🦉💖"
        ];
        
        const randomMessage = happyMessages[Math.floor(Math.random() * happyMessages.length)];
        const messageElement = document.getElementById('owlainMessage');
        if (messageElement) {
            messageElement.textContent = randomMessage;
        }
        
        setTimeout(() => {
            heart.style.opacity = '0';
            heart.style.transform = 'scale(1)';
            owlain.style.transform = 'scale(1)';
        }, 2000);
    }
}

// Mood tracking functionality
function setMood(mood) {
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    
    moodData[dateKey] = mood;
    localStorage.setItem('moodData', JSON.stringify(moodData));
    
    console.log('Mood set:', mood, 'for date:', dateKey);

    // Update Owlain appearance
    updateOwlainAppearance(mood);
    
    // Show response
    showMoodResponse(mood);
    
    // Gain XP for mood tracking
    gainXP('mood_tracking', 10);
    
    // Update streak and analytics
    updateStreakCount();
    updateAnalytics();
    updateGoalProgress();
}

function updateOwlainAppearance(mood) {
    const owlainBody = document.querySelector('.owlain-body');
    const owlainBodySmall = document.querySelector('.owlain-body-small');
    
    const colors = {
        calm: '#4A90E2',
        stressed: '#E74C3C', 
        happy: '#F1C40F',
        sad: '#95A5A6'
    };
    
    if (owlainBody) owlainBody.style.fill = colors[mood];
    if (owlainBodySmall) owlainBodySmall.style.fill = colors[mood];
}

function showMoodResponse(mood) {
    const responseElement = document.getElementById('moodResponse');
    if (!responseElement) return;
    
    const responses = owlainResponses[currentPersonality][mood];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    responseElement.style.opacity = '0';
    setTimeout(() => {
        responseElement.textContent = randomResponse;
        responseElement.style.opacity = '1';
    }, 300);
}

// Chart.js Calendar Variables
let moodCalendarChart = null;

// CHART.JS CALENDAR FUNCTIONALITY
function generateCalendar() {
    console.log('Generating Chart.js calendar...');
    
    const monthYear = document.getElementById('monthYear');
    const chartCanvas = document.getElementById('moodCalendarChart');
    
    if (!monthYear || !chartCanvas) {
        console.error('Calendar elements not found!');
        return;
    }
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Set month/year display
    monthYear.textContent = new Date(year, month).toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });

    // Destroy existing chart
    if (moodCalendarChart) {
        moodCalendarChart.destroy();
    }

    // Generate calendar data for Chart.js
    const calendarData = generateCalendarData(year, month);
    
    // Create Chart.js calendar
    const ctx = chartCanvas.getContext('2d');
    moodCalendarChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Mood Calendar',
                data: calendarData,
                backgroundColor: function(context) {
                    const point = context.parsed;
                    const dateKey = `${year}-${month}-${point.y}`;
                    const mood = moodData[dateKey];
                    
                    switch(mood) {
                        case 'calm': return '#4A90E2';
                        case 'happy': return '#F1C40F';
                        case 'stressed': return '#E74C3C';
                        case 'sad': return '#95A5A6';
                        default: return 'rgba(255, 255, 255, 0.1)';
                    }
                },
                borderColor: function(context) {
                    const point = context.parsed;
                    const dateKey = `${year}-${month}-${point.y}`;
                    const mood = moodData[dateKey];
                    
                    switch(mood) {
                        case 'calm': return '#4A90E2';
                        case 'happy': return '#F1C40F';
                        case 'stressed': return '#E74C3C';
                        case 'sad': return '#95A5A6';
                        default: return 'rgba(255, 255, 255, 0.3)';
                    }
                },
                borderWidth: 2,
                pointRadius: function(context) {
                    const point = context.parsed;
                    const dateKey = `${year}-${month}-${point.y}`;
                    return moodData[dateKey] ? 12 : 8;
                },
                pointHoverRadius: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#4facfe',
                    bodyColor: 'white',
                    borderColor: '#4facfe',
                    borderWidth: 1,
                    callbacks: {
                        title: function(context) {
                            const point = context[0].parsed;
                            const day = point.y;
                            return `${new Date(year, month).toLocaleDateString('en-US', { month: 'long' })} ${day}, ${year}`;
                        },
                        label: function(context) {
                            const point = context.parsed;
                            const dateKey = `${year}-${month}-${point.y}`;
                            const mood = moodData[dateKey];
                            
                            if (mood) {
                                const moodEmojis = { calm: '😌', happy: '😊', stressed: '😰', sad: '😔' };
                                return `${moodEmojis[mood]} ${mood.charAt(0).toUpperCase() + mood.slice(1)}`;
                            }
                            return 'No mood recorded';
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    min: 0,
                    max: 6,
                    ticks: {
                        stepSize: 1,
                        color: '#4facfe',
                        callback: function(value) {
                            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                            return days[value] || '';
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        drawBorder: false
                    }
                },
                y: {
                    type: 'linear',
                    min: 0,
                    max: 32,
                    reverse: true,
                    ticks: {
                        stepSize: 1,
                        color: '#4facfe',
                        callback: function(value) {
                            return value > 0 && value <= 31 ? value : '';
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        drawBorder: false
                    }
                }
            },
            onClick: function(event, elements) {
                if (elements.length > 0) {
                    const point = elements[0];
                    const dataPoint = moodCalendarChart.data.datasets[0].data[point.index];
                    showDayDetails(year, month, dataPoint.y);
                }
            }
        }
    });
    
    console.log('Chart.js calendar generated successfully!');
    console.log('Current mood data:', moodData);
}

function generateCalendarData(year, month) {
    const data = [];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Generate data points for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        const weekNumber = Math.floor((day + firstDay - 1) / 7) + 1;
        
        data.push({
            x: dayOfWeek,
            y: day
        });
    }
    
    return data;
}

function changeMonth(direction) {
    console.log('Changing month by:', direction);
    currentDate.setMonth(currentDate.getMonth() + direction);
    generateCalendar();
}

function showDayDetails(year, month, day) {
    const dateKey = `${year}-${month}-${day}`;
    const mood = moodData[dateKey];
    const journal = journalData[dateKey];
    const sleep = sleepData[dateKey];
    
    let details = `📅 ${month + 1}/${day}/${year}\n\n`;
    
    if (mood) {
        const moodEmojis = { calm: '😌', stressed: '😰', happy: '😊', sad: '😔' };
        details += `Mood: ${moodEmojis[mood]} ${mood.charAt(0).toUpperCase() + mood.slice(1)}\n`;
    }
    
    if (journal) {
        details += `Journal: "${journal.substring(0, 50)}..."\n`;
    }
    
    if (sleep) {
        details += `Sleep: ${sleep.hours}h, Quality: ${sleep.quality}/10\n`;
    }
    
    if (!mood && !journal && !sleep) {
        details += "No data recorded for this day.";
    }
    
    alert(details);
}

// Journal functionality
function saveJournalEntry() {
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const journalTextElement = document.getElementById('journalText');
    
    if (!journalTextElement) return;
    
    const journalText = journalTextElement.value;
    
    if (journalText.trim()) {
        journalData[dateKey] = journalText;
        localStorage.setItem('journalData', JSON.stringify(journalData));
        
        journalTextElement.value = '';
        loadJournalEntries();
        updateGoalProgress();
        
        // Gain XP for journaling
        gainXP('journaling', 15);
        
        alert("Journal entry saved! 📝✨");
    }
}

function getNewPrompt() {
    const promptElement = document.getElementById('journalPrompt');
    if (!promptElement) return;
    
    const randomPrompt = journalPrompts[Math.floor(Math.random() * journalPrompts.length)];
    promptElement.textContent = randomPrompt;
}

function loadJournalEntries() {
    const entriesContainer = document.getElementById('journalEntries');
    if (!entriesContainer) return;
    
    entriesContainer.innerHTML = '';
    
    const entries = Object.entries(journalData).slice(-5).reverse();
    
    if (entries.length === 0) {
        entriesContainer.innerHTML = '<p style="text-align: center; opacity: 0.7;">No journal entries yet. Start writing! ✨</p>';
        return;
    }
    
    entries.forEach(([date, entry]) => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'journal-entry';
        entryDiv.innerHTML = `
            <div class="journal-entry-date">${new Date(date).toLocaleDateString()}</div>
            <div>${entry}</div>
        `;
        entriesContainer.appendChild(entryDiv);
    });
}

// Meditation functionality
function setTimer(seconds) {
    meditationTime = seconds;
    currentTime = seconds;
    updateTimerDisplay();
    
    if (isTimerRunning) {
        clearInterval(meditationTimer);
        isTimerRunning = false;
        const startBtn = document.getElementById('startBtn');
        if (startBtn) startBtn.textContent = '▶️ Start';
    }
}

function toggleTimer() {
    if (isTimerRunning) {
        clearInterval(meditationTimer);
        isTimerRunning = false;
        const startBtn = document.getElementById('startBtn');
        const breathingGuide = document.getElementById('breathingGuide');
        if (startBtn) startBtn.textContent = '▶️ Start';
        if (breathingGuide) breathingGuide.textContent = 'Meditation paused. Click start to continue.';
    } else {
        startMeditation();
    }
}

function startMeditation() {
    isTimerRunning = true;
    const startBtn = document.getElementById('startBtn');
    if (startBtn) startBtn.textContent = '⏸️ Pause';
    
    meditationTimer = setInterval(() => {
        currentTime--;
        updateTimerDisplay();
        updateBreathingGuide();
        
        if (currentTime <= 0) {
            clearInterval(meditationTimer);
            isTimerRunning = false;
            const startBtn = document.getElementById('startBtn');
            const breathingGuide = document.getElementById('breathingGuide');
            if (startBtn) startBtn.textContent = '▶️ Start';
            if (breathingGuide) breathingGuide.textContent = '🎉 Meditation complete! Well done! 🧘‍♀️✨';
            
            // Gain XP for completing meditation
            gainXP('meditation', 20);
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(currentTime / 60);
    const seconds = currentTime % 60;
    const display = document.getElementById('timerDisplay');
    if (display) {
        display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

function updateBreathingGuide() {
    const cycle = currentTime % 8;
    const guides = [
        "Breathe in slowly... 🌬️",
        "Keep breathing in... 💨",
        "Hold your breath... ⏸️",
        "Hold... ⏸️",
        "Breathe out slowly... 🌊",
        "Keep breathing out... 💨",
        "Rest... 😌",
        "Rest... 😌"
    ];
    
    const guideElement = document.getElementById('breathingGuide');
    if (guideElement) {
        guideElement.textContent = guides[cycle];
    }
}

// Analytics functionality
function updateAnalytics() {
    const totalEntries = Object.keys(moodData).length;
    const happyDays = Object.values(moodData).filter(mood => mood === 'happy').length;
    const calmDays = Object.values(moodData).filter(mood => mood === 'calm').length;
    
    // Calculate longest streak
    let longestStreak = 0;
    let currentStreakCalc = 0;
    const sortedDates = Object.keys(moodData).sort();
    
    for (let date of sortedDates) {
        if (moodData[date] === 'calm') {
            currentStreakCalc++;
            longestStreak = Math.max(longestStreak, currentStreakCalc);
        } else {
            currentStreakCalc = 0;
        }
    }
    
    // Update display
    const elements = {
        totalEntries: document.getElementById('totalEntries'),
        happyDays: document.getElementById('happyDays'),
        calmDays: document.getElementById('calmDays'),
        longestStreak: document.getElementById('longestStreak')
    };
    
    if (elements.totalEntries) elements.totalEntries.textContent = totalEntries;
    if (elements.happyDays) elements.happyDays.textContent = happyDays;
    if (elements.calmDays) elements.calmDays.textContent = calmDays;
    if (elements.longestStreak) elements.longestStreak.textContent = longestStreak;
    
    // Generate insights
    generateMonthlyInsights(totalEntries, happyDays, calmDays);
}

function generateMonthlyInsights(total, happy, calm) {
    const insightsElement = document.getElementById('monthlyInsights');
    if (!insightsElement) return;
    
    if (total === 0) {
        insightsElement.textContent = "Start tracking your moods to see personalized insights!";
        return;
    }
    
    const happyPercentage = Math.round((happy / total) * 100);
    const calmPercentage = Math.round((calm / total) * 100);
    
    let insight = `This month you've been happy ${happyPercentage}% of the time and calm ${calmPercentage}% of the time. `;
    
    if (happyPercentage > 60) {
        insight += "You're radiating joy! Keep spreading that positive energy! ✨";
    } else if (calmPercentage > 50) {
        insight += "Your peaceful nature is beautiful. You're finding great balance! 🧘‍♀️";
    } else {
        insight += "Remember to be gentle with yourself. Every emotion is valid and temporary. 💕";
    }
    
    insightsElement.textContent = insight;
}

// Streak tracking
function updateStreakCount() {
    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateKey = `${checkDate.getFullYear()}-${checkDate.getMonth()}-${checkDate.getDate()}`;
        
        // Count any mood entry as part of streak (not just calm)
        if (moodData[dateKey]) {
            streak++;
        } else {
            break;
        }
    }
    
    currentStreak = streak;
    const streakElement = document.getElementById('streakCount');
    if (streakElement) {
        streakElement.textContent = streak;
    }
}

// Goals functionality
function updateGoalProgress() {
    // Mood check-in goal (daily for a week)
    const thisWeek = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        if (moodData[dateKey]) thisWeek.push(dateKey);
    }
    const moodProgress = (thisWeek.length / 7) * 100;
    const moodGoalElement = document.getElementById('moodGoalProgress');
    if (moodGoalElement) {
        moodGoalElement.style.width = moodProgress + '%';
    }
    
    // Journal goal (10 entries)
    const journalEntries = Object.keys(journalData).length;
    const journalProgress = Math.min((journalEntries / 10) * 100, 100);
    const journalGoalElement = document.getElementById('journalGoalProgress');
    if (journalGoalElement) {
        journalGoalElement.style.width = journalProgress + '%';
    }
    
    // Meditation streak goal (7 days)
    const meditationProgress = Math.min((currentStreak / 7) * 100, 100);
    const meditationGoalElement = document.getElementById('meditationGoalProgress');
    if (meditationGoalElement) {
        meditationGoalElement.style.width = meditationProgress + '%';
    }
}

function addCustomGoal() {
    const goalName = prompt("What wellness goal would you like to add?");
    if (goalName) {
        alert(`Great goal: "${goalName}"! This feature will be enhanced in future updates. For now, Owlain is cheering you on! 🎯✨`);
    }
}

// Sleep tracking
function logSleep() {
    const bedtimeElement = document.getElementById('bedtime');
    const wakeupElement = document.getElementById('wakeup');
    const qualityElement = document.getElementById('sleepQuality');
    
    if (!bedtimeElement || !wakeupElement || !qualityElement) return;
    
    const bedtime = bedtimeElement.value;
    const wakeup = wakeupElement.value;
    const quality = qualityElement.value;
    
    if (bedtime && wakeup && quality) {
        const today = new Date();
        const dateKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
        
        // Calculate sleep hours
        const bedDate = new Date(`2000-01-01 ${bedtime}`);
        const wakeDate = new Date(`2000-01-01 ${wakeup}`);
        if (wakeDate < bedDate) wakeDate.setDate(wakeDate.getDate() + 1);
        
        const hours = (wakeDate - bedDate) / (1000 * 60 * 60);
        
        sleepData[dateKey] = {
            bedtime,
            wakeup,
            quality: parseInt(quality),
            hours: hours.toFixed(1)
        };
        
        localStorage.setItem('sleepData', JSON.stringify(sleepData));
        
        // Update sleep insight
        let insight = `You slept ${hours.toFixed(1)} hours with quality ${quality}/10. `;
        if (hours >= 7 && quality >= 7) {
            insight += "Excellent sleep! This supports great emotional balance! ����";
        } else if (hours < 6 || quality < 5) {
            insight += "Consider improving your sleep routine for better mood stability. 😴";
        } else {
            insight += "Good sleep! Keep maintaining healthy sleep habits. 💤";
        }
        
        const sleepInsightElement = document.getElementById('sleepInsight');
        if (sleepInsightElement) {
            sleepInsightElement.textContent = insight;
        }
        
        // Gain XP for sleep tracking
        gainXP('sleep_tracking', 12);
        
        alert("Sleep data logged! 💤✨");
    }
}

// Settings functionality
function changePersonality(personality) {
    currentPersonality = personality;
    localStorage.setItem('owlainPersonality', personality);
    
    const personalityMessages = {
        wise: "I am now in my wise mode, ready to share ancient wisdom and deep insights with you. 🦉✨",
        playful: "Woohoo! Playful mode activated! Let's have some fun and spread joy together! 🎉🦉",
        gentle: "I'm now in gentle mode, here to offer comfort and tender care for your heart. 💕🦉"
    };
    
    const messageElement = document.getElementById('owlainMessage');
    if (messageElement) {
        messageElement.textContent = personalityMessages[personality];
    }
}

function setReminder(time) {
    if (time) {
        localStorage.setItem('reminderTime', time);
        alert(`Daily reminder set for ${time}! 🔔`);
    }
}

function toggleMusic(enabled) {
    if (enabled) {
        startCalmMusic();
    } else {
        stopMusic();
    }
    localStorage.setItem('musicEnabled', enabled);
}

function loadSettings() {
    const savedPersonality = localStorage.getItem('owlainPersonality');
    if (savedPersonality) {
        currentPersonality = savedPersonality;
        const personalitySelect = document.getElementById('owlainPersonality');
        if (personalitySelect) {
            personalitySelect.value = savedPersonality;
        }
    }
    
    const savedReminderTime = localStorage.getItem('reminderTime');
    if (savedReminderTime) {
        const reminderInput = document.getElementById('reminderTime');
        if (reminderInput) {
            reminderInput.value = savedReminderTime;
        }
    }
    
    const musicEnabled = localStorage.getItem('musicEnabled');
    if (musicEnabled !== null) {
        const musicCheckbox = document.getElementById('musicEnabled');
        if (musicCheckbox) {
            musicCheckbox.checked = musicEnabled === 'true';
        }
    }
}

function exportData() {
    const data = {
        moods: moodData,
        journal: journalData,
        sleep: sleepData,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'owlain-data-export.json';
    link.click();
    
    alert('Data exported successfully! 📊✨');
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        localStorage.clear();
        moodData = {};
        journalData = {};
        sleepData = {};
        currentStreak = 0;
        
        // Refresh displays
        updateAnalytics();
        updateStreakCount();
        loadJournalEntries();
        generateCalendar();
        
        alert('All data cleared! 🗑️');
    }
}

// Audio functionality
function startCalmMusic() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (!isPlaying) {
            createCalmTones();
            isPlaying = true;
            const audioBtn = document.getElementById('audioBtn');
            if (audioBtn) audioBtn.textContent = '🔇';
        }
    } catch (error) {
        console.log('Audio not supported or blocked');
    }
}

function stopMusic() {
    try {
        oscillators.forEach(({ oscillator, gainNode }) => {
            gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
            setTimeout(() => oscillator.stop(), 500);
        });
        oscillators = [];
        isPlaying = false;
        const audioBtn = document.getElementById('audioBtn');
        if (audioBtn) audioBtn.textContent = '🎵';
    } catch (error) {
        console.log('Error stopping music');
    }
}

function toggleAudio() {
    if (isPlaying) {
        stopMusic();
    } else {
        startCalmMusic();
    }
}

function createCalmTones() {
    try {
        const frequencies = [220, 330, 440, 550, 660];
        
        frequencies.forEach((freq, index) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.08, audioContext.currentTime + 1);
            gainNode.gain.linearRampToValueAtTime(0.04, audioContext.currentTime + 3);
            
            oscillator.start(audioContext.currentTime + index * 0.8);
            
            oscillators.push({ oscillator, gainNode });
            
            setTimeout(() => {
                gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 1);
                setTimeout(() => oscillator.stop(), 1000);
            }, 10000 + index * 1500);
        });
        
        setTimeout(() => {
            if (isPlaying) {
                createCalmTones();
            }
        }, 15000);
    } catch (error) {
        console.log('Error creating audio tones');
    }
}

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => console.log('SW registered'))
      .catch(error => console.log('SW registration failed'));
  });
}

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', init);

// Handle visibility change for reminders
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        const reminderTime = localStorage.getItem('reminderTime');
        if (reminderTime) {
            const now = new Date();
            const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            
            if (currentTime === reminderTime) {
                const today = new Date();
                const dateKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
                
                if (!moodData[dateKey]) {
                    alert("🦉 Owlain Reminder: Time for your daily mood check-in! How are you feeling today?");
                }
            }
        }
    }
});

// Auto-sync data periodically
setInterval(() => {
    if (currentUser && isAuthenticated) {
        syncData();
    }
}, 300000); // Sync every 5 minutes

//