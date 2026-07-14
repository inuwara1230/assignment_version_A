let inventory = []; 

        
    async function loadData() {
        try {
            const response = await fetch('/api/inventory');
            inventory = await response.json();
            renderTable();
        } catch (error) {
            console.error("Failed to load database:", error);
        }
    }
    
    function renderTable() {
        const tbody = document.getElementById('inventoryBody');
        tbody.innerHTML = ''; 
        inventory.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.item_code}</td>
                <td>${item.description}</td>
                <td>${item.Qty}</td>
                <td>${Number(item.price).toFixed(2)}</td>
                <td>
                    <button class="edit-btn" onclick="editItem(${index})">Edit</button>
                    <button class="danger-btn" onclick="deleteItem(${index})">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
    
    document.getElementById('inventoryForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const item_code = document.getElementById('itemCode').value;
        const description = document.getElementById('itemDesc').value;
        const Qty = parseInt(document.getElementById('itemQty').value);
        const price = parseFloat(document.getElementById('itemPrice').value);
        const editIndex = document.getElementById('editIndex').value;
        const newItem = { item_code, description, Qty, price };
        if (editIndex === "") {
            
            inventory.push(newItem);
        } else {
            
            inventory[editIndex] = newItem;
            document.getElementById('submitBtn').innerText = "Add to List";
            document.getElementById('editIndex').value = "";
        }
        this.reset(); 
        renderTable(); 
    });
    
    function deleteItem(index) {
        inventory.splice(index, 1);
        renderTable();
    }
    
    function editItem(index) {
        const item = inventory[index];
        document.getElementById('itemCode').value = item.item_code;
        document.getElementById('itemDesc').value = item.description;
        document.getElementById('itemQty').value = item.Qty;
        document.getElementById('itemPrice').value = item.price;
        
        document.getElementById('editIndex').value = index;
        document.getElementById('submitBtn').innerText = "Update Item";
    }
    
    async function updateDatabase() {
        try {
            const response = await fetch('/api/inventory/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: inventory })
            });
            if (response.ok) {
                alert("Database successfully updated!");
            } else {
                alert("Error updating database.");
            }
        } catch (error) {
            console.error("Sync error:", error);
            alert("Connection error.");
        }
    }
    // Initialize
    loadData();