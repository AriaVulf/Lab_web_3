// Показывается, пока серверный компонент страницы ждёт данные
export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Загрузка">
      <div className="skeleton h-12 w-full" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-36 w-full" />)}
      </div>
    </div>
  );
}
