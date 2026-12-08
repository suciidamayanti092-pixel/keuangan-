
const form = document.getElementById("formTransaksi");

const saldoElement = document.getElementById("saldo");
const pemasukanElement = document.getElementById("pemasukan");
const pengeluaranElement = document.getElementById("pengeluaran");
const daftarTransaksi = document.getElementById("daftarTransaksi");

const jenisInput = document.getElementById("jenis");
const keteranganInput = document.getElementById("keterangan");
const jumlahInput = document.getElementById("jumlah");
const tanggalInput = document.getElementById("tanggal");

// Mengambil data yang tersimpan
let transaksi = [];

try {
    const dataTersimpan = JSON.parse(
        localStorage.getItem("dataKeuangan")
    );

    if (Array.isArray(dataTersimpan)) {
        transaksi = dataTersimpan;
    }
} catch (error) {
    transaksi = [];
}

// Format Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

// Mengatur tanggal hari ini
tanggalInput.value = new Date()
    .toLocaleDateString("en-CA");

// Menyimpan data
function simpanData() {
    localStorage.setItem(
        "dataKeuangan",
        JSON.stringify(transaksi)
    );
}

// Menampilkan ringkasan keuangan
function tampilkanRingkasan() {
    let totalMasuk = 0;
    let totalKeluar = 0;

    transaksi.forEach(item => {
        if (item.jenis === "pemasukan") {
            totalMasuk += item.jumlah;
        } else {
            totalKeluar += item.jumlah;
        }
    });

    const saldo = totalMasuk - totalKeluar;

    saldoElement.textContent = formatRupiah(saldo);
    pemasukanElement.textContent = formatRupiah(totalMasuk);
    pengeluaranElement.textContent = formatRupiah(totalKeluar);
}

// Menampilkan riwayat transaksi
function tampilkanTransaksi() {
    daftarTransaksi.innerHTML = "";

    if (transaksi.length === 0) {
        daftarTransaksi.innerHTML =
            '<p class="kosong">Belum ada transaksi.</p>';
        return;
    }

    // Transaksi terbaru ditampilkan di atas
    const dataUrut = [...transaksi].sort((a, b) => {
        return b.tanggal.localeCompare(a.tanggal) ||
            b.id - a.id;
    });

    dataUrut.forEach(item => {
        const masuk = item.jenis === "pemasukan";

        const baris = document.createElement("div");
        baris.className = "transaksi";

        const info = document.createElement("div");
        info.className = "info-transaksi";

        const judul = document.createElement("h3");
        judul.textContent = item.keterangan;

        const tanggal = document.createElement("p");
        tanggal.textContent = item.tanggal;

        info.appendChild(judul);
        info.appendChild(tanggal);

        const kanan = document.createElement("div");
        kanan.className = "kanan";

        const nominal = document.createElement("p");
        nominal.className = "nominal " +
            (masuk ? "masuk" : "keluar");

        nominal.textContent =
            (masuk ? "+ " : "- ") + formatRupiah(item.jumlah);

        const tombolHapus = document.createElement("button");
        tombolHapus.className = "hapus";
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", function() {
            hapusTransaksi(item.id);
        });

        kanan.appendChild(nominal);
        kanan.appendChild(tombolHapus);

        baris.appendChild(info);
        baris.appendChild(kanan);

        daftarTransaksi.appendChild(baris);
    });
}

// Menambah transaksi
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const jenis = jenisInput.value;
    const keterangan = keteranganInput.value.trim();
    const jumlah = Number(jumlahInput.value);
    const tanggal = tanggalInput.value;

    if (
        !keterangan ||
        !Number.isSafeInteger(jumlah) ||
        jumlah <= 0 ||
        !tanggal
    ) {
        alert("Mohon isi semua data dengan benar!");
        return;
    }

    const dataBaru = {
        id: Date.now(),
        jenis: jenis,
        keterangan: keterangan,
        jumlah: jumlah,
        tanggal: tanggal
    };

    transaksi.push(dataBaru);

    simpanData();
    tampilkanSemua();

    form.reset();

    tanggalInput.value = new Date()
        .toLocaleDateString("en-CA");
});

// Menghapus transaksi
function hapusTransaksi(id) {
    const yakin = confirm(
        "Apakah kamu yakin ingin menghapus transaksi ini?"
    );

    if (!yakin) return;

    transaksi = transaksi.filter(item => item.id !== id);

    simpanData();
    tampilkanSemua();
}

// Memperbarui seluruh tampilan
function tampilkanSemua() {
    tampilkanRingkasan();
    tampilkanTransaksi();
}

// Menampilkan data saat website dibuka
tampilkanSemua();
