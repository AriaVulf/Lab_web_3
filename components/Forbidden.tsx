import Link from 'next/link';

export default function Forbidden() {
  return (
    <div role="alert" className="alert alert-warning">
      <span>403 — недостаточно прав для этого действия.</span>
      <Link href="/" className="btn btn-sm">К списку</Link>
    </div>
  );
}
