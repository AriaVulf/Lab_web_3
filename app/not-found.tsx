import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="card bg-base-100"><div className="card-body items-center text-center">
      <p>Корзина не найдена.</p>
      <Link href="/" className="btn btn-primary btn-sm">К списку</Link>
    </div></div>
  );
}
