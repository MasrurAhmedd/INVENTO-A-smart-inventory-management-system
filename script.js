document.addEventListener("DOMContentLoaded", function () {
    var demoAccounts = {
        manager: {
            password: "11",
            role: "manager",
            destination: "inventory%20manager/manager_dashboard.html"
        },
        admin: {
            password: "22",
            role: "admin",
            destination: "admin/admin.html"
        }
    };
    var loginPanel = document.querySelector("#login-panel");

    function showFormMessage(form, messageText) {
        var message = form.querySelector(".form-message");

        if (!message) {
            message = document.createElement("p");
            message.className = "form-message";
            message.setAttribute("role", "alert");
            form.appendChild(message);
        }

        message.textContent = messageText;
    }

    function clearFormMessage(form) {
        var message = form.querySelector(".form-message");

        if (message) {
            message.remove();
        }
    }

    function validateForm(form) {
        var fields = form.querySelectorAll("input, select, textarea");
        var searchField = form.querySelector('[name="search"]');
        var i;

        if (searchField && !searchField.value.trim()) {
            showFormMessage(form, "Please give some input.");
            searchField.focus();
            return false;
        }

        for (i = 0; i < fields.length; i += 1) {
            var field = fields[i];
            var value = field.value.trim();

            if (field.required && !value) {
                showFormMessage(form, "Please complete all required fields.");
                field.focus();
                return false;
            }

            if (value && field.type === "email" &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                showFormMessage(form, "Please enter a valid email address.");
                field.focus();
                return false;
            }

            if (value && field.type === "number") {
                var number = Number(value);
                var min = field.getAttribute("min");
                var max = field.getAttribute("max");
                var step = field.getAttribute("step");

                if ((min !== null && number < Number(min)) ||
                    (max !== null && number > Number(max))) {
                    showFormMessage(form, "Please enter a number within the allowed range.");
                    field.focus();
                    return false;
                }

                if (step === "1" && number % 1 !== 0) {
                    showFormMessage(form, "Please enter a whole number.");
                    field.focus();
                    return false;
                }
            }
        }

        var startDate = form.querySelector("#start_date");
        var endDate = form.querySelector("#end_date");

        if (startDate && endDate) {
            if (startDate.value && !endDate.value) {
                showFormMessage(form, "Please choose an end date.");
                endDate.focus();
                return false;
            }

            if (endDate.value && !startDate.value) {
                showFormMessage(form, "Please choose a start date.");
                startDate.focus();
                return false;
            }

            if (startDate.value && endDate.value && startDate.value > endDate.value) {
                showFormMessage(form, "The start date must be before the end date.");
                endDate.focus();
                return false;
            }
        }

        var restoreFile = form.querySelector("#restore_file");

        if (restoreFile && restoreFile.files.length > 0) {
            var fileName = restoreFile.files[0].name.toLowerCase();

            if (!fileName.endsWith(".sql") && !fileName.endsWith(".csv")) {
                showFormMessage(form, "Please choose a .sql or .csv backup file.");
                restoreFile.focus();
                return false;
            }
        }

        return true;
    }

    var forms = document.querySelectorAll("form");

    forms.forEach(function (form) {
        form.noValidate = true;
        form.addEventListener("submit", function (event) {
            clearFormMessage(form);

            if (!validateForm(form)) {
                event.preventDefault();
            }
        });

        form.addEventListener("reset", function () {
            clearFormMessage(form);
        });
    });

    function addTableRow(tableBodyId, values) {
        var tableBody = document.querySelector("#" + tableBodyId);
        var row = document.createElement("tr");

        values.forEach(function (value) {
            var cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    }

    function addAfterValidation(formId, addItem) {
        var form = document.querySelector("#" + formId);

        if (form) {
            form.addEventListener("submit", function (event) {
                if (event.defaultPrevented) {
                    return;
                }

                event.preventDefault();
                var valueAfterReset = addItem(form);
                form.reset();

                if (valueAfterReset) {
                    form.querySelector('[name="po_number"]').value = valueAfterReset;
                }
            });
        }
    }

    addAfterValidation("user-form", function (form) {
        var userList = document.querySelector("#user-list");
        var userNumber = String(userList.rows.length + 1);
        while (userNumber.length < 3) {
            userNumber = "0" + userNumber;
        }

        addTableRow("user-list", [
            "USR-" + userNumber,
            form.querySelector('[name="username"]').value.trim(),
            form.querySelector('[name="email"]').value.trim(),
            form.querySelector('[name="role"]').selectedOptions[0].textContent,
            form.querySelector('[name="status"]').selectedOptions[0].textContent,
            "Added"
        ]);
    });

    addAfterValidation("category-form", function (form) {
        var categoryList = document.querySelector("#category-list");

        addTableRow("category-list", [
            "CAT-" + (categoryList.rows.length + 101),
            form.querySelector('[name="cat_name"]').value.trim(),
            form.querySelector('[name="cat_desc"]').value.trim(),
            "Added"
        ]);
    });

    addAfterValidation("unit-form", function (form) {
        var unitList = document.querySelector("#unit-list");

        addTableRow("unit-list", [
            "UOM-" + (unitList.rows.length + 1),
            form.querySelector('[name="unit_name"]').value.trim(),
            form.querySelector('[name="unit_code"]').value.trim()
        ]);
    });

    addAfterValidation("product-form", function (form) {
        addTableRow("product-list", [
            form.querySelector('[name="sku"]').value.trim(),
            form.querySelector('[name="prod_name"]').value.trim(),
            form.querySelector('[name="category"]').value,
            form.querySelector('[name="unit_price"]').value,
            form.querySelector('[name="stock_qty"]').value,
            form.querySelector('[name="reorder_level"]').value,
            "Added"
        ]);
    });

    addAfterValidation("supplier-form", function (form) {
        var supplierList = document.querySelector("#supplier-list");
        var supplierNumber = String(supplierList.rows.length + 1);
        while (supplierNumber.length < 2) {
            supplierNumber = "0" + supplierNumber;
        }

        addTableRow("supplier-list", [
            "SUP-" + supplierNumber,
            form.querySelector('[name="sup_name"]').value.trim(),
            form.querySelector('[name="contact_person"]').value.trim(),
            form.querySelector('[name="sup_email"]').value.trim(),
            form.querySelector('[name="sup_phone"]').value.trim(),
            "Added"
        ]);
    });

    addAfterValidation("purchase-order-form", function (form) {
        var poNumber = form.querySelector('[name="po_number"]');
        var currentNumber = Number(poNumber.value.split("-").pop());
        var nextNumber = String(currentNumber + 1);

        addTableRow("purchase-order-list", [
            poNumber.value,
            form.querySelector('[name="supplier"]').value,
            form.querySelector('[name="item_sku"]').value.trim() +
                " (Qty: " + form.querySelector('[name="order_qty"]').value + ")",
            "Pending Approval",
            form.querySelector('[name="expected_date"]').value,
            "Added"
        ]);

        while (nextNumber.length < 3) {
            nextNumber = "0" + nextNumber;
        }
        return "PO-2026-" + nextNumber;
    });

    if (loginPanel) {
        loginPanel.addEventListener("submit", function (event) {
            if (event.defaultPrevented) {
                return;
            }

            event.preventDefault();
            var username = loginPanel.querySelector('[name="username"]').value.trim().toLowerCase();
            var password = loginPanel.querySelector('[name="password"]').value;
            var account = demoAccounts[username];

            if (!account || account.password !== password) {
                showFormMessage(loginPanel, "Incorrect username or password.");
                return;
            }

            sessionStorage.setItem("inventoryRole", account.role);
            window.location.href = account.destination;
        });
    }

    var pagePath = decodeURIComponent(window.location.pathname).toLowerCase();
    var requiredRole = pagePath.indexOf("/admin/") !== -1
        ? "admin"
        : pagePath.indexOf("/inventory manager/") !== -1
            ? "manager"
            : null;

    if (requiredRole && sessionStorage.getItem("inventoryRole") !== requiredRole) {
        window.location.replace("../index.html");
    }

    var restoreFile = document.querySelector("#restore_file");

    if (restoreFile) {
        restoreFile.form.addEventListener("submit", function (event) {
            if (event.defaultPrevented) {
                return;
            }

            if (!window.confirm("Are you sure you want to restore? Current data will be overwritten.")) {
                event.preventDefault();
            }
        });
    }

    var actionLinks = document.querySelectorAll('a[href="#"]');

    actionLinks.forEach(function (link) {
        var action = link.textContent.trim().toLowerCase();

        if (action === "delete" || action === "deactivate" || action === "cancel") {
            link.addEventListener("click", function (event) {
                event.preventDefault();

                if (window.confirm("Are you sure you want to " + action + "?")) {
                    window.alert("This is a demo. The action was not saved.");
                }
            });
        }
    });
});
