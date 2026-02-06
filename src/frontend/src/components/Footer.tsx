import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 py-3 px-4">
      <div className="text-center text-sm text-gray-600">
        © 2025. Built with{' '}
        <Heart className="inline h-4 w-4 text-red-500 fill-red-500" />{' '}
        using{' '}
        <a
          href="https://caffeine.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-600 hover:text-purple-700 font-medium"
        >
          caffeine.ai
        </a>
      </div>
    </footer>
  );
}
