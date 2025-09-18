function openNav() {
    document.getElementById("mySidenav").style.width = "250px";
    document.getElementById("closebtn").style.display = "block";
}

function closeNav() {
    document.getElementById("mySidenav").style.width = "0";
    document.getElementById("closebtn").style.display = "none";
}

function toggleNightMode() {
     const html = document.querySelector('html'); // or 'body' depending on where your attribute is set
     const darkSwitchMobile = document.getElementById('darkSwitchMobile');
     const darkSwitchLargeScreen = document.getElementById('darkSwitchLargeScreen');
    
     if (darkSwitchMobile.checked || darkSwitchLargeScreen.checked) {
         html.setAttribute('data-theme', 'dark');
            // localStorage.setItem("theme", "dark");
     } else {
         html.setAttribute('data-theme', 'light');
            // localStorage.setItem("theme", "light");
     }
}

// var setDarkMode = (active = false) => {
//       var wrapper = document.querySelector(":root");

//       if (active) {
//         wrapper.setAttribute("data-bs-theme", "dark");
//         localStorage.setItem("theme", "dark");
//       } else {
//         wrapper.setAttribute("data-bs-theme", "light");
//         localStorage.setItem("theme", "light");
//       }
//     };

//     var toggleDarkMode = () => {
//       var theme = document.querySelector(":root").getAttribute("data-bs-theme"); // If the current theme is "light", we want to activate dark

//       setDarkMode(theme === "light");
//     };

//     var initDarkMode = () => {
//       var theme = localStorage.getItem("theme");

//       if (theme == "dark") {
//         setDarkMode(true);
//       } else {
//         setDarkMode(false);
//       }

//       var toggleButton = document.querySelector(".dark-light-switcher");
//       toggleButton && toggleButton.addEventListener("click", toggleDarkMode);
//     };

//     initDarkMode();


const balanceElement = document.getElementById('balance');
const eyeIcon = document.querySelector('.fa-eye');
const eyeSlashIcon = document.querySelector('.fa-eye-slash');
const convertNaira = document.querySelector('.convert-naira');
const convertDollar = document.querySelector('.convert-dollar');
var balance = balanceElement.textContent;

function addThousandSeparator(number) {
    return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Extract the numerical value from the balance text
const balanceValue = parseFloat(balance.replace('$', '').replace(',', ''));

// Add thousand separators to the balance value
const formattedBalance = '$' + addThousandSeparator(balanceValue.toFixed(2));

// Update the balance text with thousand separators
balanceElement.textContent = formattedBalance;

    
eyeSlashIcon.addEventListener('click', function () {
    eyeIcon.classList.remove('hidden');
    eyeSlashIcon.classList.add('hidden');
    balanceElement.textContent = '******';
    convertNaira.style.visibility = 'hidden';
    convertDollar.style.visibility = 'hidden';
});

eyeIcon.addEventListener('click', function () {
    eyeIcon.classList.add('hidden');
    eyeSlashIcon.classList.remove('hidden');
    balanceElement.textContent = formattedBalance; // Replace with original balance
    convertDollar.style.visibility = 'visible';
});

convertNaira.addEventListener('click', function () {
    const balance = parseFloat(balanceElement.textContent.replace('$', '').replace('₦', '').replace(/,/g, ''));
    // Conversion rate to Naira
    const nairaBalance = balance * 1000; // Assuming 1 USD = 1000 NGN
    if (!eyeSlashIcon.classList.contains('hidden')){
        balanceElement.textContent = `₦${nairaBalance.toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    } else {
        balanceElement.textContent = '******';
    };
    convertNaira.classList.add('hidden');
    convertDollar.classList.remove('hidden');
});

convertDollar.addEventListener('click', function () {
    const balance = parseFloat(balanceElement.textContent.replace('₦', '').replace(/,/g, ''));
    // Conversion rate to Dollar
    const dollarBalance = balance / 1000; // Assuming 1 USD = 1000 NGN
    if (!eyeSlashIcon.classList.contains('hidden')){
        balanceElement.textContent = `$${dollarBalance.toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    } else {
        balanceElement.textContent = '******';
    };
    convertDollar.classList.add('hidden');
    convertNaira.classList.remove('hidden');
});
        

setTimeout(function() {
    var alertElement = document.querySelector('.alert');
    alertElement.classList.remove('show');
    alertElement.classList.add('hidden'); // Optional: Add a hide class for custom CSS animations or styling
}, 7000);
        