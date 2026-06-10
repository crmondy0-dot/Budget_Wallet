

// ==========================================================================
// 0. نظام إدارة الحسابات وتسجيل الدخول (Authentication System)
// ==========================================================================

const authOverlay = document.getElementById('auth-overlay');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authTitle = document.getElementById('auth-title');
const logoutBtn = document.getElementById('logout-btn');

// أزرار التحويل بين النماذج
document.getElementById('go-to-register').addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    authTitle.innerText = 'إنشاء حساب جديد 📝';
});

document.getElementById('go-to-login').addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    authTitle.innerText = 'تسجيل الدخول للمنصة 🔐';
});

// دالة التحقق - نستخدم هنا sessionStorage حتى تنتهي الجلسة بإغلاق المتصفح
function checkLoginStatus() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn'); 
    if (isLoggedIn === 'true') {
        authOverlay.style.display = 'none';
        logoutBtn.style.display = 'block';
    } else {
        authOverlay.style.display = 'flex';
        logoutBtn.style.display = 'none';
    }
}

// حدث إنشاء حساب جديد (يبقى في localStorage لكي لا يضطر لإنشاء حساب جديد في كل مرة)
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;

    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];

    const userExists = users.some(user => user.username === username);
    if (userExists) {
        alert('اسم المستخدم هذا مسجل بالفعل، اختر اسماً آخر.');
        return;
    }

    users.push({ username: username, password: password });
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    alert('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
    registerForm.reset();
    document.getElementById('go-to-login').click();
});

// حدث تسجيل الدخول (يحفظ الحالة في sessionStorage للجلسة الحالية فقط)
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const validUser = users.find(user => user.username === username && user.password === password);

    if (validUser) {
        // تخزين مؤقت يختفي بإغلاق التبويب/المتصفح
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('currentUser', username);
        
        alert(`مرحباً بك مجدداً يا ${username} 👋`);
        loginForm.reset();
        checkLoginStatus();
    } else {
        alert('خطأ في اسم المستخدم أو كلمة المرور! حاول مجدداً.');
    }
});

// حدث تسجيل الخروج اليدوي
logoutBtn.addEventListener('click', () => {
    if (confirm('هل أنت متأكد من رغبتك في تسجيل الخروج؟')) {
        sessionStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('currentUser');
        checkLoginStatus();
        document.querySelector('.nav-btn').click(); // العودة للرئيسية
    }
});

// تشغيل الفحص المبدئي فوراً عند فتح الصفحة أو تحديثها
checkLoginStatus();


// ==========================================================================
// 1. نظام التنقل والتحكم بالصفحات المتعددة (Tabs Navigation)
// ==========================================================================
const navButtons = document.querySelectorAll('.nav-btn');
const pageSections = document.querySelectorAll('.page-section');

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        // إزالة الكلاس النشط من جميع الأزرار والصفحات
        navButtons.forEach(btn => btn.classList.remove('active'));
        pageSections.forEach(section => section.classList.remove('active'));

        // تفعيل الزر الحالي والصفحة المستهدفة
        button.classList.add('active');
        const targetPageId = button.getAttribute('data-target');
        document.getElementById(targetPageId).classList.add('active');
    });
});


// ==========================================================================
// 2. جلب عناصر واجهة المحفظة الإلكترونية
// ==========================================================================
const expenseForm = document.getElementById('expense-form');//اضافة مصاريف
const textInput = document.getElementById('text');//بيان المصروف
const amountInput = document.getElementById('amount');//قيمة المبلغ
const categoryInput = document.getElementById('category');//قائمة الفئة المنسدلة
const expenseList = document.getElementById('expense-list');//الارشيف
const totalAmount = document.getElementById('total-amount');//الميزانية المتبقية
const themeToggle = document.getElementById('theme-toggle');//تبديل الثيم 

const budgetInput = document.getElementById('budget-input');//ادخال مبلغ الايداع
const saveBudgetBtn = document.getElementById('save-budget-btn');//زر ايداع الرصيد
const resetBudgetBtn = document.getElementById('reset-budget-btn');//تصفية المحفظة


// ==========================================================================
// 3. إدارة البيانات والذاكرة المحلية Local Storage
// ==========================================================================
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let totalDepositedBudget = parseFloat(localStorage.getItem('totalDepositedBudget')) || 0;

function updateLocalStorage() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('totalDepositedBudget', totalDepositedBudget);
}


// ==========================================================================
// 4. الدوال البرمجية وتحديث الواجهة (DOM)
// ==========================================================================
function updateDOM() {
    // تصفير المحتوى لمنع التكرار
    expenseList.innerHTML = '';
    let totalExpenses = 0;

    // بناء الأرشيف وحساب المجموع
    expenses.forEach(function(expense) {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="list-details">
                <strong>${expense.text}</strong>
                <span class="category-badge">${expense.category}</span>
            </div>
            <div class="list-actions">
                <span class="amount-display" style="color: #e74c3c; font-weight: bold;">-${expense.amount.toFixed(2)} ر.ي</span>
                <button class="btn-delete" data-id="${expense.id}">حذف 🗑️</button>
            </div>
        `;
        expenseList.appendChild(li);
        totalExpenses += expense.amount;
    });

    // حساب الرصيد المتبقي التراكمي
    let remainingBalance = totalDepositedBudget - totalExpenses;
    totalAmount.innerText = remainingBalance.toFixed(2) + ' ر.ي';
}

// دالة إيداع رصيد جديد
function depositBudget() {
    const enteredAmount = parseFloat(budgetInput.value);
    
    if (!isNaN(enteredAmount) && enteredAmount > 0) {
        totalDepositedBudget += enteredAmount;
        updateLocalStorage();
        updateDOM();
        budgetInput.value = '';
        alert('تم إضافة مبلغ التغذية الجديد إلى محفظتك بنجاح!');
    } else {
        alert('الرجاء إدخال مبلغ صحيح وموجب لإضافته.');
    }
}

// دالة تصفير المحفظة نهائياً
function resetWallet() {
    if (confirm('هل أنت متأكد من رغبتك في تصفير المحفظة وحذف جميع البيانات والمصاريف نهائياً؟')) {
        totalDepositedBudget = 0;
        expenses = [];
        updateLocalStorage();
        updateDOM();
        alert('تم تصفير المحفظة بنجاح!');
    }
}

// دالة إضافة عملية شراء ومصروف
function addExpense(e) {
    e.preventDefault();

    const expense = {
        id: Date.now(),
        text: textInput.value.trim(),
        amount: parseFloat(amountInput.value),
        category: categoryInput.value
    };

    expenses.push(expense);
    updateLocalStorage();
    updateDOM();

    textInput.value = '';
    amountInput.value = '';
}

// دالة حذف مصروف من القائمة
function handleListClick(e) {
    if (e.target.classList.contains('btn-delete')) {
        const clickedId = parseInt(e.target.getAttribute('data-id'));
        expenses = expenses.filter(expense => expense.id !== clickedId);
        updateLocalStorage();
        updateDOM();
    }
}


// ==========================================================================
// 5. نظام إدارة المظهر والوضع الداكن الموحد (Global Dark Mode)
// ==========================================================================
function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerText = 'الوضع الفاتح ☀️';
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeToggle.innerText = 'الوضع الداكن 🌙';
    }
}

themeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    let newTheme = 'light';
    
    if (currentTheme !== 'dark') {
        newTheme = 'dark';
    }
    
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
});

// تطبيق الثيم المحفوظ تلقائياً عند تحميل أي صفحة
const savedTheme = localStorage.getItem('theme') || 'light';
applyTheme(savedTheme);


// ==========================================================================
// 6. ربط الأحداث والتشغيل المبدئي
// ==========================================================================
saveBudgetBtn.addEventListener('click', depositBudget);
resetBudgetBtn.addEventListener('click', resetWallet);
expenseForm.addEventListener('submit', addExpense);
expenseList.addEventListener('click', handleListClick);

// تشغيل وتحديث البيانات عند فتح التطبيق أول مرة
updateDOM();
