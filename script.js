
// ======================================
// 1. FORMAT HARGA RUPIAH
// ======================================

function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(angka);
}


// ======================================
// 2. VARIABEL PRODUK DAN PESANAN
// ======================================

let semuaProduk = [];
let kategoriAktif = "Semua";

let semuaPesanan = JSON.parse(
    localStorage.getItem("pesananRafli") || "[]"
);


// ======================================
// 3. MENAMPILKAN PRODUK
// ======================================

function displayProducts(data) {

    const list = document.getElementById("productList");
    const status = document.getElementById("status");

    list.innerHTML = "";

    if (data.length === 0) {
        status.textContent = "Produk tidak ditemukan.";
        list.innerHTML = "<p>Produk tidak ditemukan.</p>";
        return;
    }

    data.forEach(function(product) {

        const card = document.createElement("div");
        card.className = "product-card";

        // Membuat gambar produk
        const imageBox = document.createElement("div");
        imageBox.className = "product-image";

        const image = document.createElement("img");

        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        // Jika gambar tidak ditemukan
        image.onerror = function() {
            imageBox.innerHTML =
                '<div class="image-error">Gambar tidak ditemukan</div>';

            console.error(
                "Gambar gagal dimuat:",
                product.image
            );
        };

        imageBox.appendChild(image);

        // Informasi produk
        const info = document.createElement("div");
        info.className = "product-info";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = product.category;

        const description = document.createElement("p");
        description.textContent = product.description;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = formatRupiah(product.price);

        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Pilih Produk";
        button.dataset.id = product.id;

        info.appendChild(title);
        info.appendChild(category);
        info.appendChild(description);
        info.appendChild(price);
        info.appendChild(button);

        card.appendChild(imageBox);
        card.appendChild(info);

        list.appendChild(card);

    });

    status.textContent =
        data.length + " produk berhasil ditampilkan.";
}


// ======================================
// 4. MEMUAT PRODUCTS.JSON
// ======================================

async function loadProducts() {

    const status = document.getElementById("status");

    try {

        status.textContent = "Memuat produk...";

        const response = await fetch("./products.json");

        if (!response.ok) {
            throw new Error("Products.json tidak ditemukan.");
        }

        semuaProduk = await response.json();

        console.log("Produk berhasil dimuat:", semuaProduk);

        displayProducts(semuaProduk);

        // Mengisi pilihan produk pada formulir
        const select = document.getElementById("pilihProduk");

        semuaProduk.forEach(function(product) {

            const option = document.createElement("option");

            option.value = product.id;

            option.textContent =
                product.name + " - " + formatRupiah(product.price);

            select.appendChild(option);

        });

    } catch (error) {

        console.error(error);

        status.textContent =
            "Gagal memuat produk. Periksa products.json.";

        document.getElementById("productList").innerHTML =
            "<p>Produk belum dapat ditampilkan.</p>";

    }
}


// ======================================
// 5. PENCARIAN PRODUK
// ======================================

function searchProducts() {

    const search = document.getElementById("search");

    search.addEventListener("input", function() {

        const keyword = this.value.toLowerCase();

        const hasil = semuaProduk.filter(function(product) {

            const cocokNama =
                product.name.toLowerCase().includes(keyword);

            const cocokKategori =
                kategoriAktif === "Semua" ||
                product.category.toLowerCase() ===
                kategoriAktif.toLowerCase();

            return cocokNama && cocokKategori;

        });

        displayProducts(hasil);

    });

}


// ======================================
// 6. FILTER KATEGORI
// ======================================

function filterProducts() {

    const buttons = document.querySelectorAll(".filter");

    buttons.forEach(function(button) {

        button.addEventListener("click", function() {

            buttons.forEach(function(btn) {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            kategoriAktif = this.dataset.category;

            const keyword =
                document.getElementById("search").value.toLowerCase();

            const hasil = semuaProduk.filter(function(product) {

                const cocokKategori =
                    kategoriAktif === "Semua" ||
                    product.category.toLowerCase() ===
                    kategoriAktif.toLowerCase();

                const cocokNama =
                    product.name.toLowerCase().includes(keyword);

                return cocokKategori && cocokNama;

            });

            displayProducts(hasil);

        });

    });

}


// ======================================
// 7. TOMBOL PILIH PRODUK
// ======================================

document.getElementById("productList").addEventListener(
    "click",
    function(event) {

        if (event.target.classList.contains("add-btn")) {

            const id = Number(event.target.dataset.id);

            document.getElementById("pilihProduk").value = id;

            document.getElementById("form-pesanan")
                .scrollIntoView({ behavior: "smooth" });

        }

    }
);


// ======================================
// 8. MENYIMPAN PESANAN
// ======================================

document.getElementById("orderForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const nama = document.getElementById("nama").value.trim();
        const email = document.getElementById("email").value.trim();
        const telepon = document.getElementById("telepon").value.trim();

        const idProduk = Number(
            document.getElementById("pilihProduk").value
        );

        const jumlah = Number(
            document.getElementById("jumlah").value
        );

        const catatan = document.getElementById("catatan").value;

        const product = semuaProduk.find(function(item) {
            return item.id === idProduk;
        });

        if (!product || jumlah < 1) {
            document.getElementById("pesan").textContent =
                "Silakan pilih produk dan jumlah yang benar.";

            return;
        }

        const pesananBaru = {
            id: Date.now(),
            nama: nama,
            email: email,
            telepon: telepon,
            produk: product.name,
            jumlah: jumlah,
            catatan: catatan
        };

        semuaPesanan.push(pesananBaru);

        localStorage.setItem(
            "pesananRafli",
            JSON.stringify(semuaPesanan)
        );

        document.getElementById("pesan").textContent =
            "Pesanan berhasil disimpan!";

        this.reset();

        document.getElementById("jumlah").value = 1;

        tampilkanPesanan();

    }
);


// ======================================
// 9. MENAMPILKAN DAFTAR PESANAN
// ======================================

function tampilkanPesanan() {

    const daftar = document.getElementById("daftarPesanan");

    const jumlah = document.getElementById("jumlahPesanan");

    daftar.innerHTML = "";

    jumlah.textContent =
        semuaPesanan.length + " pesanan";

    if (semuaPesanan.length === 0) {

        daftar.innerHTML = `
            <tr>
                <td colspan="5">Belum ada pesanan.</td>
            </tr>
        `;

        return;
    }

    semuaPesanan.forEach(function(pesanan) {

        const row = document.createElement("tr");

        const data = [
            pesanan.nama,
            pesanan.produk,
            pesanan.jumlah,
            pesanan.telepon
        ];

        data.forEach(function(value) {

            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);

        });

        const aksi = document.createElement("td");

        const hapus = document.createElement("button");

        hapus.className = "delete-btn";
        hapus.textContent = "Hapus";
        hapus.dataset.id = pesanan.id;

        aksi.appendChild(hapus);
        row.appendChild(aksi);

        daftar.appendChild(row);

    });

}


// ======================================
// 10. MENGHAPUS PESANAN
// ======================================

document.getElementById("daftarPesanan").addEventListener(
    "click",
    function(event) {

        if (event.target.classList.contains("delete-btn")) {

            const id = Number(event.target.dataset.id);

            semuaPesanan = semuaPesanan.filter(function(item) {
                return item.id !== id;
            });

            localStorage.setItem(
                "pesananRafli",
                JSON.stringify(semuaPesanan)
            );

            tampilkanPesanan();

        }

    }
);


// ======================================
// 11. MENU RESPONSIVE
// ======================================

document.getElementById("menuBtn").addEventListener(
    "click",
    function() {

        document.getElementById("menu").classList.toggle("open");

    }
);


// ======================================
// 12. MENJALANKAN SEMUA FUNGSI
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    loadProducts();

    searchProducts();

    filterProducts();

    tampilkanPesanan();

});
