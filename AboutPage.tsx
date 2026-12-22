import {Picture} from '../../Picture'
import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Heart, Sparkles, Shield, Clock, Users, ArrowRight } from 'lucide-react';
import { IMAGES } from '../../assets/images';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* Header Banner */}
      <section className="bg-[#213224] text-white py-16 sm:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#B3CDB8] uppercase">
            <Leaf className="w-3.5 h-3.5 text-[#A1C9A7]" />
            <span>Câu chuyện thương hiệu</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Về An Nhiên Spa — Khơi Nguồn Năng Lượng Tự Nhiên
          </h1>
          <p className="text-base text-[#C7D9C9] font-light leading-relaxed">
            Nơi kết nối con người với thiên nhiên, mang lại sự bình yên sâu lắng trong tâm hồn và vẻ đẹp rạng rỡ từ làn da khỏe khoắn.
          </p>
        </div>
      </section>

      {/* Brand Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="text-xs font-bold uppercase tracking-widest text-[#5C7E63]">
              Khởi nguồn
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#233527] leading-tight">
              Hành Trình Tìm Lại Cân Bằng Giữa Cuộc Sống Bận Rộn
            </h2>
            <div className="space-y-4 text-sm text-[#4E6252] leading-relaxed">
              <p>
                An Nhiên Spa ra đời từ mong ước giản dị: tạo nên một ốc đảo xanh an tịnh ngay giữa lòng phố thị, nơi mọi vị khách khi bước qua cánh cửa đều có thể trút bỏ những áp lực, lo toan để hòa mình vào hương thơm cỏ cây và thanh âm dịu dàng.
              </p>
              <p>
                Tên gọi <strong>“An Nhiên”</strong> đại diện cho tâm thế an yên, tự tại trước vạn vật. Chúng tôi tin rằng vẻ đẹp bền vững không đến từ những biện pháp xâm lấn cấp tốc, mà bắt nguồn từ một cơ thể khỏe mạnh, một khí huyết lưu thông và một tinh thần thanh thản.
              </p>
              <p>
                Toàn bộ liệu trình tại An Nhiên đều được nghiên cứu kỹ lưỡng, kết hợp giữa tri thức thảo dược Đông y truyền thống và kỹ thuật chăm sóc khoa học hiện đại, nhằm nuôi dưỡng làn da và hệ thần kinh một cách an toàn, lành tính nhất.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-xl border border-[#DFD9C8]">
              <Picture
                src={IMAGES.heroSpaAmbiance}
                alt="Không gian phòng trị liệu An Nhiên Spa"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-6 -left-4 sm:left-6 bg-white p-5 rounded-2xl shadow-lg border border-[#DFDAC8] max-w-xs hidden sm:block">
              <div className="font-serif font-bold text-sm text-[#273B2C] mb-1">Thiết kế chuẩn thiền vị</div>
              <p className="text-xs text-[#5E7262]">
                Sử dụng vật liệu tre nứa, đá cuội tự nhiên và ánh sáng dịu mắt để tạo sự thư giãn tối ưu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#F3F0E6] py-16 border-y border-[#E2DDCB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-[#5C7E63]">
              Tôn chỉ hoạt động
            </div>
            <h2 className="font-serif text-3xl font-bold text-[#233527]">
              Sứ Mệnh & 4 Giá Trị Cốt Lõi
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-[#DFDAC8] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#406747] flex items-center justify-center">
                <Leaf className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-bold text-[#233527]">Thuần Khiết Tự Nhiên</h3>
              <p className="text-xs text-[#5D7060] leading-relaxed">
                Nói không với các hóa chất độc hại, cam kết sử dụng nguyên liệu thảo mộc lành tính có xuất xứ rõ ràng.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-[#DFDAC8] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#406747] flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-bold text-[#233527]">Chăm Sóc Tận Tâm</h3>
              <p className="text-xs text-[#5D7060] leading-relaxed">
                Xem khách hàng như người thân, lắng nghe tường tận từng mong muốn để mang lại sự phục vụ trọn vẹn nhất.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-[#DFDAC8] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#406747] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-bold text-[#233527]">Minh Bạch & Trách Nhiệm</h3>
              <p className="text-xs text-[#5D7060] leading-relaxed">
                Rõ ràng về giá cả, thời lượng dịch vụ và quy định đặt cọc hoàn tiền, không phát sinh chi phí ẩn.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-[#DFDAC8] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#406747] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-bold text-[#233527]">Nâng Niu Cảm Xúc</h3>
              <p className="text-xs text-[#5D7060] leading-relaxed">
                Đem lại trải nghiệm đa giác quan: mắt ngắm cảnh xanh, mũi ngửi hương thơm, tai nghe tiếng nhạc thiền.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Spa Space Gallery */}
      <section className="bg-[#FAF9F5] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-[#5C7E63]">
            Không Gian Trải Nghiệm
          </div>
          <h2 className="font-serif text-3xl font-bold text-[#233527]">
            Góc Nhỏ An Nhiên
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-xs border border-[#E0DBCB]">
            <Picture
              src={IMAGES.heroSpaAmbiance}
              alt="Phòng trị liệu"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-xs border border-[#E0DBCB]">
            <Picture
              src={IMAGES.serviceFacialTreatment}
              alt="Khu vực chăm sóc da"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-xs border border-[#E0DBCB]">
            <Picture
              src={IMAGES.serviceBodyScrub}
              alt="Góc thảo dược và bồn tắm"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
