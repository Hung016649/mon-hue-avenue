// Proxy (trước đây gọi là middleware) chạy TRƯỚC mỗi request khớp `matcher`, giống một Filter trong Java Servlet.
// Việc ở đây: làm mới phiên đăng nhập Supabase (token hết hạn thì đổi token mới và ghi lại cookie).
// KHÔNG kiểm quyền admin ở đây: quyền kiểm ở server trong từng trang/thao tác (xem src/lib/auth.ts).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          // Ghi cookie mới vào cả request (để trang đọc được ngay) lẫn response (để trình duyệt giữ)
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // getUser() hỏi Supabase xem phiên còn hợp lệ không (và làm mới nếu cần)
  await supabase.auth.getUser();
  return response;
}

// Chỉ chạy cho khu quản lý; trang khách không cần đăng nhập nên không tốn thời gian này
export const config = {
  matcher: ["/quan-ly/:path*"],
};
