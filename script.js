document.addEventListener('DOMContentLoaded', () => {
    // --- NAVIGASI TAB ---
    const navButtons = document.querySelectorAll('.nav-button');
    const tabContents = document.querySelectorAll('.tab-content');

    const activateTab = (tabName) => {
        navButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.style.display = 'none');
        document.querySelector(`.nav-button[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).style.display = 'block';
    };

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            activateTab(tabName);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    
    const totalDonasiSpan = document.getElementById('totalDonasi');
    const donaturForm = document.getElementById('donaturForm');
    const penerimaForm = document.getElementById('penerimaForm');
    const transaksiForm = document.getElementById('transaksiForm');

    const donaturTableBody = document.querySelector('#donaturTable tbody');
    const penerimaTableBody = document.querySelector('#penerimaTable tbody');
    const transaksiTableBody = document.querySelector('#transaksiTable tbody');

    const idDonaturSelect = document.getElementById('id_donatur');
    const idPenerimaSelect = document.getElementById('id_penerima');

    // === Helper: Ambil Laporan Total Donasi ===
    const fetchTotalDonasi = async () => {
        try {
            const response = await fetch('/api/laporan/total_donasi');
            const data = await response.json();
            const total = parseFloat(data.total_donasi).toLocaleString('id-ID', { style: 'currency', currency: 'IDR' });
            totalDonasiSpan.textContent = total;
        } catch (error) {
            console.error('Error fetching total donasi:', error);
        }
    };

    // === Helper: Isi Dropdown ===
    const fillDropdown = (selectElement, data, valueKey, textKey) => {
        const currentValue = selectElement.value;
        selectElement.innerHTML = '<option value="">-- Pilih --</option>';
        data.forEach(item => {
            const option = document.createElement('option');
            option.value = item[valueKey];
            option.textContent = item[textKey];
            if (item[valueKey] == currentValue) option.selected = true;
            selectElement.appendChild(option);
        });
    };

    // === 1. CRUD DONATUR ===

    const fetchDonatur = async () => {
        try {
            const response = await fetch('/api/donatur');
            const data = await response.json();
            donaturTableBody.innerHTML = '';
            data.forEach(entry => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${entry.id}</td>
                    <td>${entry.nama}</td>
                    <td>${entry.kontak || '-'}</td>
                    <td>
                        <button class="btn-edit" onclick="editDonatur(${entry.id}, '${entry.nama}', '${entry.kontak || ''}')">Edit</button>
                        <button class="btn-delete" onclick="deleteDonatur(${entry.id})">Hapus</button>
                    </td>
                `;
                donaturTableBody.appendChild(row);
            });
            fillDropdown(idDonaturSelect, data, 'id', 'nama');
        } catch (error) {
            console.error('Error fetching donatur:', error);
        }
    };

    const resetDonaturForm = () => {
        donaturForm.reset();
        document.getElementById('donatur-id').value = '';
        document.getElementById('submit-donatur').textContent = 'Simpan Donatur';
        document.getElementById('cancel-donatur').style.display = 'none';
    };

    donaturForm.addEventListener('submit', async (e) => submitForm(e, donaturForm, '/api/donatur', resetDonaturForm, fetchDonatur));
    document.getElementById('cancel-donatur').addEventListener('click', resetDonaturForm);

    window.editDonatur = (id, nama, kontak) => {
        document.getElementById('donatur-id').value = id;
        document.getElementById('nama_donatur').value = nama;
        document.getElementById('kontak_donatur').value = kontak;
        document.getElementById('submit-donatur').textContent = 'Update Donatur';
        document.getElementById('cancel-donatur').style.display = 'inline-block';
        activateTab('donatur');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.deleteDonatur = async (id) => deleteEntry(id, '/api/donatur', fetchDonatur);

    // === 2. CRUD PENERIMA ===

    const fetchPenerima = async () => {
        try {
            const response = await fetch('/api/penerima');
            const data = await response.json();
            penerimaTableBody.innerHTML = '';
            data.forEach(entry => {
                const row = document.createElement('tr');
                const safeAlamat = entry.alamat.replace(/'/g, "\\'"); 
                row.innerHTML = `
                    <td>${entry.id}</td>
                    <td>${entry.nama}</td>
                    <td>${entry.alamat}</td>
                    <td>${entry.kategori}</td>
                    <td>
                        <button class="btn-edit" onclick="editPenerima(${entry.id}, '${entry.nama}', '${safeAlamat}', '${entry.kategori}')">Edit</button>
                        <button class="btn-delete" onclick="deletePenerima(${entry.id})">Hapus</button>
                    </td>
                `;
                penerimaTableBody.appendChild(row);
            });
            fillDropdown(idPenerimaSelect, data, 'id', 'nama');
        } catch (error) {
            console.error('Error fetching penerima:', error);
        }
    };

    const resetPenerimaForm = () => {
        penerimaForm.reset();
        document.getElementById('penerima-id').value = '';
        document.getElementById('submit-penerima').textContent = 'Simpan Penerima';
        document.getElementById('cancel-penerima').style.display = 'none';
    };

    penerimaForm.addEventListener('submit', async (e) => submitForm(e, penerimaForm, '/api/penerima', resetPenerimaForm, fetchPenerima));
    document.getElementById('cancel-penerima').addEventListener('click', resetPenerimaForm);

    window.editPenerima = (id, nama, alamat, kategori) => {
        document.getElementById('penerima-id').value = id;
        document.getElementById('nama_penerima').value = nama;
        document.getElementById('alamat_penerima').value = alamat;
        document.getElementById('kategori_penerima').value = kategori;
        document.getElementById('submit-penerima').textContent = 'Update Penerima';
        document.getElementById('cancel-penerima').style.display = 'inline-block';
        activateTab('penerima');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.deletePenerima = async (id) => deleteEntry(id, '/api/penerima', fetchPenerima);

    // === 3. CRUD TRANSAKSI ===

    const fetchTransaksi = async () => {
        try {
            const response = await fetch('/api/transaksi');
            const data = await response.json();
            transaksiTableBody.innerHTML = '';
            data.forEach(entry => {
                const date = new Date(entry.tanggal_donasi).toLocaleDateString('id-ID');
                const jumlahRp = parseFloat(entry.jumlah).toLocaleString('id-ID');
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${entry.id}</td>
                    <td>${entry.nama_donatur}</td>
                    <td>${entry.nama_penerima}</td>
                    <td>Rp ${jumlahRp}</td>
                    <td>${entry.jenis_donasi}</td>
                    <td>${date}</td>
                    <td>
                        <button class="btn-delete" onclick="deleteTransaksi(${entry.id})">Hapus</button>
                    </td>
                `;
                transaksiTableBody.appendChild(row);
            });
            fetchTotalDonasi();
        } catch (error) {
            console.error('Error fetching transaksi:', error);
        }
    };

    const resetTransaksiForm = () => {
        transaksiForm.reset();
        document.getElementById('transaksi-id').value = '';
        document.getElementById('submit-transaksi').textContent = 'Catat Transaksi';
        document.getElementById('cancel-transaksi').style.display = 'none';
        idDonaturSelect.value = '';
        idPenerimaSelect.value = '';
    };

    transaksiForm.addEventListener('submit', async (e) => submitForm(e, transaksiForm, '/api/transaksi', resetTransaksiForm, fetchTransaksi));
    document.getElementById('cancel-transaksi').addEventListener('click', resetTransaksiForm);

    window.deleteTransaksi = async (id) => deleteEntry(id, '/api/transaksi', fetchTransaksi);

    // === FUNGSI UMUM (Generalized Submit & Delete) ===

    async function submitForm(e, form, urlPrefix, resetCallback, refreshCallback) {
        e.preventDefault();
        const idInput = form.querySelector('input[name="id"]');
        const id = idInput ? idInput.value : '';
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        const url = id ? `${urlPrefix}/${id}` : urlPrefix;
        const method = id ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                resetCallback();
                if (urlPrefix.includes('/donatur') || urlPrefix.includes('/penerima')) {
                    await fetchDonatur();
                    await fetchPenerima();
                }
                await refreshCallback();
            } else {
                const errorData = await response.json();
                alert(`Gagal menyimpan data: ${errorData.error || 'Terjadi kesalahan'}`);
                console.error('Gagal menyimpan data:', errorData);
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    }

    async function deleteEntry(id, urlPrefix, refreshCallback) {
        if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
            try {
                const response = await fetch(`${urlPrefix}/${id}`, { method: 'DELETE' });
                if (response.ok) {
                    if (urlPrefix.includes('/donatur') || urlPrefix.includes('/penerima')) {
                        await fetchDonatur();
                        await fetchPenerima();
                    }
                    await refreshCallback();
                } else {
                    const errorData = await response.json();
                    alert(`Gagal menghapus data: ${errorData.error || 'Terjadi kesalahan'}`);
                    console.error('Gagal menghapus data:', errorData);
                }
            } catch (error) {
                console.error('Error deleting data:', error);
            }
        }
    }

    // --- Inisialisasi ---
    fetchDonatur();
    fetchPenerima();
    fetchTransaksi();
    activateTab('transaksi');
});
