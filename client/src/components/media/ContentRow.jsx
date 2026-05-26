import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight, HiArrowRight } from 'react-icons/hi2';
import MediaCard from './MediaCard';
import './ContentRow.css';

export default function ContentRow({ title, items = [], type = 'movie', viewAllTo }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const amount = 600;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  if (items.length === 0) return null;

  return (
    <section className="wv-content-row">
      <div className="wv-content-row__header">
        <h2 className="wv-content-row__title">{title}</h2>
        <div className="wv-content-row__controls">
          {viewAllTo && (
            <Link to={viewAllTo} className="wv-content-row__view-all">
              View All <HiArrowRight />
            </Link>
          )}
          <button className="wv-content-row__arrow" onClick={() => scroll('left')}>
            <HiChevronLeft />
          </button>
          <button className="wv-content-row__arrow" onClick={() => scroll('right')}>
            <HiChevronRight />
          </button>
        </div>
      </div>

      <div className="wv-content-row__scroll scroll-row" ref={scrollRef}>
        {items.map((item, i) => (
          <MediaCard key={item.id} item={item} type={type} index={i} />
        ))}
      </div>
    </section>
  );
}
