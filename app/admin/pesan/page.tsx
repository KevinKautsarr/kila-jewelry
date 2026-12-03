import { prisma } from "@/src/lib/prisma";
import ContactMessageActions from "@/src/components/admin/ContactMessageActions";
import Pagination from "@/src/components/Pagination";

const PAGE_SIZE = 10;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const [totalCount, unreadCount, messages] = await Promise.all([
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.contactMessage.findMany({
      orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl text-foreground">Pesan Masuk</h1>
        {unreadCount > 0 && (
          <span className="border border-white/20 px-3 py-1 text-xs uppercase tracking-widest text-foreground">
            {unreadCount} Belum Dibaca
          </span>
        )}
      </div>

      {messages.length === 0 ? (
        <p className="mt-10 border border-white/10 p-8 text-center text-sm text-muted">
          Belum ada pesan dari halaman kontak.
        </p>
      ) : (
        <ul className="mt-10 space-y-4">
          {messages.map((msg) => (
            <li
              key={msg.id}
              className={`border p-6 ${
                msg.isRead ? "border-white/10 opacity-75" : "border-white/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-serif text-lg text-foreground">
                      {msg.name}
                    </p>
                    {!msg.isRead && (
                      <span className="border border-foreground px-2 py-0.5 text-[10px] uppercase tracking-widest text-foreground">
                        Baru
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${msg.email}`}
                    className="mt-1 inline-block text-xs text-muted underline hover:text-foreground"
                  >
                    {msg.email}
                  </a>
                </div>

                <p className="text-xs text-muted">
                  {new Date(msg.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground">
                {msg.message}
              </p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <ContactMessageActions id={msg.id} isRead={msg.isRead} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/admin/pesan"
      />
    </div>
  );
}
