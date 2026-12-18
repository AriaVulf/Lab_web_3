'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="alert alert-error">
      <span>Не удалось загрузить данные. Проверьте соединение и попробуйте ещё раз.</span>
      <button className="btn btn-sm" onClick={reset}>Повторить</button>
    </div>
  );
}
