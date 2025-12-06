// Admin credentials
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

// Check login status
function checkLogin() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (isLoggedIn) {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('admin-dashboard').style.display = 'block';
        loadProducts();
    }
}

// Login functionality
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem('adminLoggedIn', 'true');
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('admin-dashboard').style.display = 'block';
        loadProducts();
    } else {
        alert('Username atau password salah!');
    }
});

// Logout functionality
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('adminLoggedIn');
    document.getElementById('login-section').style.display = 'flex';
    document.getElementById('admin-dashboard').style.display = 'none';
});

// Load products
async function loadProducts() {
    try {
        const response = await fetch('/products');
        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Display products in table
function displayProducts(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><img src="${product.image}?v=${product.updatedAt}" alt="${product.name}" class="product-image-preview"></td>
            <td>${product.name}</td>
            <td>Rp ${product.price.toLocaleString()}</td>
            <td>${product.description}</td>
            <td>${product.isBestSeller ? '⭐ Ya' : 'Tidak'}</td>
            <td>${product.favoriteCount}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editProduct('${product.id}')">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct('${product.id}')">Hapus</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Add new product
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    const products = await fetch('/products').then(res => res.json());
    const newId = (Math.max(...products.map(p => parseInt(p.id))) + 1).toString();
    
    const productData = {
        id: newId,
        name: document.getElementById('product-name').value,
        price: parseInt(document.getElementById('product-price').value),
        description: document.getElementById('product-description').value,
        isBestSeller: document.getElementById('is-best-seller').checked,
        favoriteCount: 0,
        updatedAt: Date.now()
    };
    
    formData.append('productId', newId);
    formData.append('image', document.getElementById('product-image').files[0]);
    
    try {
        // Upload image
        const uploadResponse = await fetch('/admin/upload', {
            method: 'POST',
            body: formData
        });
        
        if (uploadResponse.ok) {
            const result = await uploadResponse.json();
            productData.image = `/uploads/product-${newId}.jpg`;
            
            // Save product data
            const saveResponse = await fetch('/admin/edit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });
            
            if (saveResponse.ok) {
                alert('Produk berhasil ditambahkan!');
                document.getElementById('add-product-form').reset();
                loadProducts();
            }
        }
    } catch (error) {
        console.error('Error adding product:', error);
        alert('Gagal menambahkan produk!');
    }
});

// Edit product
async function editProduct(productId) {
    const products = await fetch('/products').then(res => res.json());
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('edit-product-id').value = product.id;
        document.getElementById('edit-product-name').value = product.name;
        document.getElementById('edit-product-price').value = product.price;
        document.getElementById('edit-product-description').value = product.description;
        document.getElementById('edit-is-best-seller').checked = product.isBestSeller;
        
        document.getElementById('edit-modal').style.display = 'flex';
    }
}

// Close modal
document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('edit-modal').style.display = 'none';
});

// Update product
document.getElementById('edit-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const productId = document.getElementById('edit-product-id').value;
    const imageFile = document.getElementById('edit-product-image').files[0];
    
    const productData = {
        id: productId,
        name: document.getElementById('edit-product-name').value,
        price: parseInt(document.getElementById('edit-product-price').value),
        description: document.getElementById('edit-product-description').value,
        isBestSeller: document.getElementById('edit-is-best-seller').checked
    };
    
    try {
        // If new image is provided, upload it first
        if (imageFile) {
            const formData = new FormData();
            formData.append('productId', productId);
            formData.append('image', imageFile);
            
            const uploadResponse = await fetch('/admin/upload', {
                method: 'POST',
                body: formData
            });
            
            if (!uploadResponse.ok) {
                throw new Error('Failed to upload image');
            }
        }
        
        // Update product data
        const updateResponse = await fetch('/admin/edit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        
        if (updateResponse.ok) {
            alert('Produk berhasil diupdate!');
            document.getElementById('edit-modal').style.display = 'none';
            loadProducts();
        }
    } catch (error) {
        console.error('Error updating product:', error);
        alert('Gagal mengupdate produk!');
    }
});

// Delete product
async function deleteProduct(productId) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
        try {
            const response = await fetch(`/admin/delete/${productId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Produk berhasil dihapus!');
                loadProducts();
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Gagal menghapus produk!');
        }
    }
}

// Initialize
checkLogin();