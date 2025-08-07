// Function to add a new row to the earnings or deductions table
function addTableRow(section) {
  const list = document.getElementById(`${section}-list`);
  const newRow = document.createElement('div');
  newRow.classList.add('row');
  newRow.innerHTML = `
    <input type="text" placeholder="Enter Title" class="${section.slice(0, -1)}-type rounded-lg px-3 py-2">
    <input type="number" min="0" class="${section.slice(0, -1)}-amount rounded-lg px-3 py-2" oninput="calculateSummary()" onchange="validatePositive(this)" required>
    <span class="remove-btn" onclick="removeField(this)">&times;</span>
  `;
  list.appendChild(newRow);
}

// Function to add an additional field to the employee pay summary section
function addAdditionalField(section) {
  const container = document.getElementById(`additional-${section}-fields`);
  const newFieldGroup = document.createElement('div');
  newFieldGroup.classList.add('input-group', 'with-remove-btn');
  newFieldGroup.innerHTML = `
    <label contenteditable="true">New Field Name (Click to edit)</label>
    <div style="display: flex; align-items: center;">
      <input type="text" placeholder="Enter value" class="rounded-lg px-3 py-2">
      <span class="remove-btn" onclick="removeField(this)">&times;</span>
    </div>
  `;
  container.appendChild(newFieldGroup);
}

// Function to remove a field
function removeField(button) {
  const parent = button.closest('.row, .input-group');
  if (parent) {
    parent.remove();
    if (parent.closest('.earnings-section') || parent.closest('.deductions-section')) {
      calculateSummary();
    }
  }
}

// New function to validate for positive values
function validatePositive(input) {
  if (input.value < 0) {
    alert("Please enter a positive value.");
    input.value = 0; // Set the value to 0
    calculateSummary(); // Recalculate after correction
  }
}

// Function to calculate total earnings, deductions, and net payable
function calculateSummary() {
  const paidDays = parseFloat(document.getElementById('paidDays').value) || 30;
  const lossOfPayDays = parseFloat(document.getElementById('lossOfPayDays').value) || 0;
  const totalWorkingDays = paidDays + lossOfPayDays;

  let totalEarnings = 0;

  document.querySelectorAll('.earning-amount').forEach((input) => {
    const value = parseFloat(input.value);
    if (!isNaN(value) && value >= 0) {
        const typeInput = input.parentElement.querySelector('.earning-type');
        const type = typeInput ? typeInput.value : '';
        let finalValue = value;

        // Apply LOP deduction for Basic salary
        if (type.toLowerCase().trim() === 'basic' && totalWorkingDays > 0) {
          finalValue = (value / totalWorkingDays) * paidDays;
        }

        totalEarnings += finalValue;
    }
  });

  let totalDeductions = 0;
  document.querySelectorAll('.deduction-amount').forEach(input => {
    const value = parseFloat(input.value);
    if (!isNaN(value) && value >= 0) {
      totalDeductions += value;
    }
  });

  const totalNetPayable = totalEarnings - totalDeductions;

  document.getElementById('total-earnings').textContent = `₹ ${totalEarnings.toFixed(2)}`;
  document.getElementById('total-deductions').textContent = `₹ ${totalDeductions.toFixed(2)}`;
  document.getElementById('summary-total-earnings').textContent = `₹ ${totalEarnings.toFixed(2)}`;
  document.getElementById('summary-total-deductions').textContent = `₹ ${totalDeductions.toFixed(2)}`;
  document.getElementById('total-net-payable').textContent = `₹ ${totalNetPayable.toFixed(2)}`;
}

// Function to handle logo upload
function previewLogo(event) {
  const [file] = event.target.files;
  if (file) {
    const maxSizeMB = 1;
    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    if (file.size > maxSizeBytes) {
      alert(`Logo size exceeds ${maxSizeMB}MB. Please upload a smaller file.`);
      event.target.value = "";
      return;
    }

    const logoPreview = document.getElementById('logoPreview');
    logoPreview.src = URL.createObjectURL(file);
    logoPreview.classList.remove('hidden');
  }
}

// Validate employee name
function isValidEmployeeName(name) {
  const pattern = /^[A-Za-z\s]+$/;
  return pattern.test(name);
}

// Function to print the payslip with a validation check
function printPayslip() {
  // Get all required input fields
  const requiredFields = [
    document.getElementById('companyName'),
    document.getElementById('companyAddress'),
    document.getElementById('employeeName'),
    document.getElementById('payPeriodStart'),
    document.getElementById('paidDays'),
    document.getElementById('payDate'),
    document.getElementById('payslipMonth')
  ];

  // Check if any required field is empty
  for (const field of requiredFields) {
    if (!field.value.trim()) {
      alert("Please fill in all the required fields.");
      return;
    }
  }

  // Validate employee name format
  const employeeName = document.getElementById('employeeName').value.trim();
  if (!isValidEmployeeName(employeeName)) {
    alert("Please enter a valid employee name (letters and spaces only).");
    return;
  }
  
  // If all checks pass, proceed with printing
  window.print();
}

// Reset the form
function resetForm() {
  document.getElementById('companyName').value = '';
  document.getElementById('companyAddress').value = '';
  document.getElementById('employeeName').value = '';
  document.getElementById('employeeId').value = '';
  document.getElementById('payPeriodStart').value = '';
  
  // Correcting the element ID here as 'payPeriodEnd' is not present in the HTML
  // document.getElementById('payPeriodEnd').value = ''; // This line is commented out or can be removed
  
  document.getElementById('paidDays').value = '';
  document.getElementById('lossOfPayDays').value = '0';
  document.getElementById('payDate').value = '';
  document.getElementById('payslipMonth').value = '';

  // Resetting logo preview and input field
  const logoPreview = document.getElementById('logoPreview');
  logoPreview.src = '';
  logoPreview.classList.add('hidden');
  document.getElementById('logoInput').value = '';
  
  document.getElementById('additional-employee-fields').innerHTML = '';

  // Resetting to initial earnings rows
  document.getElementById('earnings-list').innerHTML = `
    <div class="row">
      <input type="text" value="Basic" class="earning-type rounded-lg px-3 py-2">
      <input type="number" min="0" class="earning-amount rounded-lg px-3 py-2" oninput="calculateSummary()" onchange="validatePositive(this)">
    </div>
    <div class="row">
      <input type="text" value="House Rent Allowance" class="earning-type rounded-lg px-3 py-2">
      <input type="number" min="0" class="earning-amount rounded-lg px-3 py-2" oninput="calculateSummary()" onchange="validatePositive(this)">
    </div>
  `;

  // Resetting to initial deductions rows
  document.getElementById('deductions-list').innerHTML = `
    <div class="row">
      <input type="text" value="Income tax" class="deduction-type rounded-lg px-3 py-2">
      <input type="number" min="0" class="deduction-amount rounded-lg px-3 py-2" oninput="calculateSummary()" onchange="validatePositive(this)">
    </div>
    <div class="row">
      <input type="text" value="Provident Fund" class="deduction-type rounded-lg px-3 py-2">
      <input type="number" min="0" class="deduction-amount rounded-lg px-3 py-2" oninput="calculateSummary()" onchange="validatePositive(this)">
    </div>
  `;

  calculateSummary();
}

// Initial load calculation
document.addEventListener('DOMContentLoaded', () => {
  calculateSummary();

  // Auto recalculate if LOP or PaidDays change
  document.getElementById('paidDays').addEventListener('input', calculateSummary);
  document.getElementById('lossOfPayDays').addEventListener('input', calculateSummary);
});
