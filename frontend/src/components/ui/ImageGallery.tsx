import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

export function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [current, setCurrent] = useState(0);
  const imgs = images.length > 0 ? images : ['/placeholder-product.jpg'];

  const next = () => setCurrent((c) => (c + 1) % imgs.length);
  const prev = () => setCurrent((c) => (c - 1 + imgs.length) % imgs.length);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800 group">
        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={getImageUrl(imgs[current])}
            alt={alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full object-contain"
          />
        </AnimatePresence>
        {imgs.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 dark:bg-slate-900/90 p-2 opacity-0 group-hover:opacity-100 transition shadow-lg"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 dark:bg-slate-900/90 p-2 opacity-0 group-hover:opacity-100 transition shadow-lg"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {imgs.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {imgs.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`shrink-0 h-20 w-20 rounded-lg border-2 overflow-hidden transition ${
                i === current ? 'border-primary-500' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={getImageUrl(img)} alt={`${alt} ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
