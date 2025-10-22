const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const date = document.getElementById('date');
const search = document.getElementById('search');
const categoryFilter = document.getElementById('category-filter');
const exportData = document.getElementById('export-data');
const clearAll = document.getElementById('clear-all');

// Category icons mapping
const categoryIcons = {
  food: '🍽️',
  transport: '🚗',
  entertainment: '🎬',
  shopping: '🛍️',
  bills: '💡',
  healthcare: '🏥',
  income: '💰',
  other: '📝'
};

// Set default date to today
date.value = new Date().toISOString().split('T')[0];

// const dummyTransactions = [
//   { id: 1, text: 'Flower', amount: -20 },
//   { id: 2, text: 'Salary', amount: 300 },
//   { id: 3, text: 'Book', amount: -10 },
//   { id: 4, text: 'Camera', amount: 150 }
// ];

const localStorageTransactions = JSON.parse(
  localStorage.getItem('transactions')
);

let transactions =
  localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// Add transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === '' || amount.value.trim() === '') {
    alert('Please add a description and amount');
    return;
  }

  const transactionType = document.querySelector('input[name="type"]:checked').value;
  const transactionAmount = parseFloat(amount.value);
  
  const transaction = {
    id: generateID(),
    text: text.value,
    amount: transactionType === 'income' ? Math.abs(transactionAmount) : -Math.abs(transactionAmount),
    category: category.value,
    date: date.value,
    type: transactionType,
    createdAt: new Date().toISOString()
  };

  transactions.unshift(transaction); // Add to beginning of array
  updateLocalStorage();
  init();
  clearForm();
}

// Clear form after adding transaction
function clearForm() {
  text.value = '';
  amount.value = '';
  category.value = 'food';
  date.value = new Date().toISOString().split('T')[0];
  document.querySelector('input[name="type"][value="expense"]').checked = true;
}

// Generate random ID
function generateID() {
  return Math.floor(Math.random() * 100000000);
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? '-' : '+';
  const icon = categoryIcons[transaction.category] || '📝';
  
  const item = document.createElement('li');
  item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');
  
  const formattedDate = new Date(transaction.date).toLocaleDateString();
  
  item.innerHTML = `
    <div class="transaction-info">
      <div>${icon} ${transaction.text}</div>
      <div class="transaction-details">${transaction.category} • ${formattedDate}</div>
    </div>
    <div class="transaction-amount">
      ${sign}₦${formatNumber(Math.abs(transaction.amount).toFixed(2))}
      <button class="delete-btn" onclick="removeTransaction(${transaction.id})">×</button>
    </div>
  `;

  list.appendChild(item);
}

// Format number with commas
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Update the balance, income and expense
function updateValues() {
  const amounts = transactions.map(transaction => transaction.amount);

  const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

  const income = amounts
    .filter(item => item > 0)
    .reduce((acc, item) => (acc += item), 0)
    .toFixed(2);

  const expense = (
    amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) *
    -1
  ).toFixed(2);

  balance.innerText = `₦${formatNumber(total)}`;
  money_plus.innerText = `₦${formatNumber(income)}`;
  money_minus.innerText = `₦${formatNumber(expense)}`;
}

// Remove transaction by ID
function removeTransaction(id) {
  if (confirm('Are you sure you want to delete this transaction?')) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    init();
  }
}

// Filter transactions
function filterTransactions() {
  const searchTerm = search.value.toLowerCase();
  const categoryTerm = categoryFilter.value;
  
  let filteredTransactions = transactions;
  
  // Search filter
  if (searchTerm) {
    filteredTransactions = filteredTransactions.filter(transaction =>
      transaction.text.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm)
    );
  }
  
  // Category filter
  if (categoryTerm) {
    filteredTransactions = filteredTransactions.filter(transaction =>
      transaction.category === categoryTerm
    );
  }
  
  return filteredTransactions;
}

// Display filtered transactions
function displayTransactions() {
  const filteredTransactions = filterTransactions();
  list.innerHTML = '';
  
  if (filteredTransactions.length === 0) {
    list.innerHTML = '<li style="text-align: center; color: #666; padding: 20px;">No transactions found</li>';
    return;
  }
  
  filteredTransactions.forEach(addTransactionDOM);
}

// Export data as CSV
function exportToCSV() {
  if (transactions.length === 0) {
    alert('No data to export');
    return;
  }
  
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const csvContent = [
    headers.join(','),
    ...transactions.map(transaction => [
      transaction.date,
      `"${transaction.text}"`,
      transaction.category,
      transaction.type,
      transaction.amount.toFixed(2)
    ].join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expense-tracker-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
}

// Clear all data
function clearAllData() {
  if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
    transactions = [];
    updateLocalStorage();
    init();
  }
}

// Update local storage transactions
function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Init app
function init() {
  displayTransactions();
  updateValues();
}

// Event listeners
form.addEventListener('submit', addTransaction);
search.addEventListener('input', displayTransactions);
categoryFilter.addEventListener('change', displayTransactions);
exportData.addEventListener('click', exportToCSV);
clearAll.addEventListener('click', clearAllData);

// Initialize the app
init();