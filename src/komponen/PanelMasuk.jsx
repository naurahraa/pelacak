import { Bell, Clock, Send } from 'lucide-react'
import { Tanda } from './Tanda.jsx'

// Panel biru di sebelah form masuk dan daftar: cara kerja Pelacak dalam tiga langkah
export function PanelMasuk() {
  return (
    <aside className="panel-masuk">
      <div>
        <h2>Tahu lamaran mana yang perlu diurus hari ini</h2>
        <ol className="jejak">
          <li>
            <span className="jejak__titik"><Send aria-hidden absoluteStrokeWidth /></span>
            <div><p className="jejak__tanggal">16 Des</p><p className="jejak__teks">Kamu catat lamaran yang baru dikirim</p></div>
          </li>
          <li>
            <span className="jejak__titik jejak__titik--terang"><Clock aria-hidden absoluteStrokeWidth /></span>
            <div>
              <p className="jejak__tanggal">23 Des</p>
              <p className="jejak__teks">Pelacak kasih tahu waktunya follow-up</p>
              <div className="jejak__contoh">
                <div><p className="judul-kecil">Rasi Lentera</p><p className="teks-kecil">UI/UX Designer Intern</p></div>
                <Tanda jenis="follow-up">Hari ini</Tanda>
              </div>
            </div>
          </li>
          <li>
            <span className="jejak__titik"><Bell aria-hidden absoluteStrokeWidth /></span>
            <div><p className="jejak__tanggal">30 Des</p><p className="jejak__teks">Belum ada kabar? Kamu diingatkan lagi</p></div>
          </li>
        </ol>
      </div>
    </aside>
  )
}
