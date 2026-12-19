# AICraft Studio — Phần Mềm Tính Thông Số Ép Nhựa & HMI Sản Xuất Thông Minh Mã Nguồn Mở

<p align="center">
  <a href="./README.md">English</a> &nbsp;|&nbsp;
  <a href="./README-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="./README-JA.md">日本語</a> &nbsp;|&nbsp;
  <a href="./README-DE.md">Deutsch</a> &nbsp;|&nbsp;
  <a href="./README-ES.md">Español</a> &nbsp;|&nbsp;
  <strong>Tiếng Việt</strong>
</p>

[![Mở Studio Online](https://img.shields.io/badge/Live_Studio-aicraft4injection.com%2Fstudio-06b6d4?style=flat-square&logo=googlechrome&logoColor=white)](https://aicraft4injection.com/studio/?lang=vi)
[![GitHub Stars](https://img.shields.io/github/stars/aicraft-industrial/aicraft-injection-molding-studio?style=flat-square&logo=github&color=eab308)](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/stargazers)
[![Giấy phép MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue_3-TypeScript-3b82f6?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![6 Ngôn Ngữ](https://img.shields.io/badge/Ngôn_ngữ-6_Ngôn_ngữ-6366f1?style=flat-square)](#tính-năng--biểu-đồ-hmi-công-nghiệp)

> **Bàn làm việc HMI công nghiệp mã nguồn mở, không cần backend cho ngành ép phun nhựa và sản xuất thông minh (Smart Manufacturing) — tích hợp công cụ tính thông số thử khuôn T1 theo vật lý (Scientific Molding), in phiếu cài đặt máy ép nhựa A4 và xử lý vòng kín 25 lỗi ép nhựa (thiếu liệu/short shot, ba via/flash, rút lõm, đường hàn, cháy khí, cong vênh, sọc bạc) qua [AICraft Injection Process API](https://aicraft4injection.com/?lang=vi).**

![AICraft Studio Industrial HMI](./docs/preview-dark.png)

- **Dùng trực tuyến (Không cần cài đặt)**: **[https://aicraft4injection.com/studio/?lang=vi](https://aicraft4injection.com/studio/?lang=vi)**
- **Nhận 30 lượt API miễn phí (Không cần thẻ)**: Nhập email ngay trong Studio hoặc tại **[https://aicraft4injection.com/?lang=vi#pricing](https://aicraft4injection.com/?lang=vi#pricing)**
- **Bản HTML di động cho máy tính xưởng**: Tải `AICraft-Studio-Portable.html` tại **[Releases](https://github.com/aicraft-industrial/aicraft-injection-molding-studio/releases/latest)** và nhấp đúp để mở ngay
- **Máy chủ MCP cho AI Agent (Claude / Cursor / Glama)**: **[aicraft-mcp-server](https://github.com/aicraft-industrial/aicraft-mcp-server)**

---

## Vì Sao Nên Dùng AICraft Studio?

- **Không Backend — Bảo Mật Cục Bộ 100%**: Toàn bộ dữ liệu máy ép, khuôn, nhựa và lịch sử thử khuôn `T1 → T2 → T3` được lưu ngay trong **IndexedDB** trình duyệt của bạn (gom nhóm theo Job ID, mặc định thu gọn hiển thị tóm tắt và hỗ trợ xuất/nhập JSON). API Key chỉ lưu ở `localStorage` và gọi thẳng tới động cơ AICraft qua HTTPS.
- **Trải Nghiệm Ngay Không Cần Key**: Tích hợp sẵn **3 mẫu khuôn công nghiệp thực tế** (*Viền Taplo ABS 2.2 mm*, *Thấu kính PC 1.8 mm*, *Nắp mỏng PP 1.0 mm*) kèm kết quả `T1 Phát bắn đầu` và `T2 So sánh sửa lỗi`.
- **Thư Viện Thương Mại Tích Hợp (168 Mã Nhựa & 66 Máy Ép)**: Ngoài bộ mẫu nhanh (~15 trường cốt lõi), tích hợp sẵn 168 mã nhựa thương mại và 66 dòng máy ép nhựa (50T–3300T) cùng đầy đủ thông số vật lý chuyên sâu.

---

## Tính Năng & Biểu Đồ HMI Công Nghiệp

| Phân hệ | Tính năng nổi bật |
| :--- | :--- |
| **Sơ Đồ Hành Trình Trục Vít (SVG)** | Hiển thị điểm cuối lấy keo `MEL`, các đoạn chuyển phun `IL0..ILn`, điểm chuyển áp `VPTL`, đệm nhựa, hút ngược `DDAM` và thể tích quét `cm³`. |
| **Biểu Đồ Nhiệt Xi-lanh & Khuôn** | Dải vùng nhiệt `BT4 → BT1 → NT` đầu phun, nhiệt độ khuôn và kênh nóng kèm mức tăng/giảm `Δ °C`. |
| **Đường Cong Phun & Giữ Áp Đa Đoạn** | Biểu diễn tốc độ `IV` & áp suất `IP` theo hành trình, vạch chuyển áp `V/P`, giữ áp `PP × PT`, làm nguội `CT` và đường tham chiếu vòng trước. |
| **Tối Ưu 25 Mã Lỗi & 4 Mục Tiêu** | Chọn lỗi trực quan kèm mức độ, vị trí lỗi (gần/giữa/xa cổng keo), 4 mục tiêu tối ưu, rào chắn chất lượng và 6 chỉ số đo thực tế tại máy. |
| **Hộp Trắng Vật Lý & Hợp Đồng Thử Khuôn** | Hiển thị chuỗi tính toán `recommend_thinking`, dư địa cửa sổ công nghệ và quy trình kiểm chứng, dừng khẩn cấp, hoàn tác an toàn. |
| **Lịch Sử Thu Gọn, Phiếu A4 & Tiện Ích Dev** | **Lịch sử thử khuôn theo Job ID mặc định thu gọn** (hiển thị tóm tắt, bấm để mở chi tiết từng vòng), **In Phiếu A4 kèm dung sai QA**, giao diện tối/sáng, **6 ngôn ngữ**, `MPa / bar` và xuất mã **cURL / Python / JSON / MCP**. |

---

## Cài Đặt Nhanh

```bash
# Chạy cục bộ (Vue 3 + TypeScript + Tailwind CSS v4)
git clone https://github.com/aicraft-industrial/aicraft-injection-molding-studio.git
cd aicraft-injection-molding-studio
npm install
npm run dev

# Tự triển khai bằng Docker (~22 MB)
docker build -t aicraft-studio .
docker run -d -p 8080:80 --name aicraft-studio aicraft-studio
```

---

## Giấy Phép

Phát hành theo [Giấy phép MIT](./LICENSE).
