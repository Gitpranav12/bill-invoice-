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

// Function to validate "Paid Days" and "Loss of Pay Days"
function validateNumberInput(input) {
    const value = parseFloat(input.value);

    // Check for negative value
    if (value < 0) {
        alert("Please enter a positive value.");
        input.value = 0;
    }
    // Check for value greater than 31
    else if (value > 31) {
        alert("The value cannot be greater than 31.");
        input.value = 31;
    }

    calculateSummary();
}

// Function to calculate total earnings, deductions, and net payable
function calculateSummary() {
    const lossOfPayDays = parseFloat(document.getElementById('lossOfPayDays').value) || 0;
    
    // ✅ Updated Line: Use Paid Days instead of fixed 30
    const totalDaysInMonth = parseFloat(document.getElementById('paidDays').value) || 30;

    let totalEarnings = 0;

    document.querySelectorAll('.earning-amount').forEach((input) => {
        const value = parseFloat(input.value);
        if (!isNaN(value) && value >= 0) {
            const typeInput = input.parentElement.querySelector('.earning-type');
            const type = typeInput ? typeInput.value : '';
            let finalValue = value;

            if (type.toLowerCase().trim() === 'basic' && totalDaysInMonth > 0) {
                const dailyRate = value / totalDaysInMonth;
                const lopDeductionAmount = dailyRate * lossOfPayDays;
                finalValue = value - lopDeductionAmount;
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

// Initial load calculation
document.addEventListener('DOMContentLoaded', () => {
    calculateSummary();

    // Auto recalculate and validate if LOP or PaidDays change
    document.getElementById('paidDays').addEventListener('input', () => validateNumberInput(document.getElementById('paidDays')));
    document.getElementById('lossOfPayDays').addEventListener('input', () => validateNumberInput(document.getElementById('lossOfPayDays')));
});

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
    const requiredFields = [
        document.getElementById('companyName'),
        document.getElementById('companyAddress'),
        document.getElementById('employeeName'),
        document.getElementById('payPeriodStart'),
        document.getElementById('paidDays'),
        document.getElementById('payDate'),
        document.getElementById('payslipMonth')
    ];

    for (const field of requiredFields) {
        if (!field.value.trim()) {
            alert("Please fill in all the required fields.");
            return;
        }
    }

    const employeeName = document.getElementById('employeeName').value.trim();
    if (!isValidEmployeeName(employeeName)) {
        alert("Please enter a valid employee name (letters and spaces only).");
        return;
    }

    window.print();
}

// Reset the form
function resetForm() {
    document.getElementById('companyName').value = '';
    document.getElementById('companyAddress').value = '';
    document.getElementById('employeeName').value = '';
    document.getElementById('employeeId').value = '';
    document.getElementById('payPeriodStart').value = '';
    document.getElementById('paidDays').value = '';
    document.getElementById('lossOfPayDays').value = '0';
    document.getElementById('payDate').value = '';
    document.getElementById('payslipMonth').value = '';

    const logoPreview = document.getElementById('logoPreview');
    logoPreview.src = '';
    logoPreview.classList.add('hidden');
    document.getElementById('logoInput').value = '';

    document.getElementById('additional-employee-fields').innerHTML = '';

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

