import { Link } from 'react-router-dom';

export default function Logo({ className = '', mobile = false }) {
  return (
    <Link to="/" aria-label="Meesho home" className={`inline-flex ${mobile ? 'min-w-0' : 'shrink-0'} items-center rounded-md ${className}`}>
      <img
        src="/assets/meesho_BIG.png"
        alt="Meesho"
        className={`object-contain ${mobile ? 'h-9 w-[180px] max-w-full' : 'h-11 w-auto max-w-[200px]'}`}
      />
    </Link>
  );
}
