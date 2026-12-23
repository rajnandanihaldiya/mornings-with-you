import { HeartIcon, SunIcon } from './Icons.jsx';
import { PostageStamp } from './PostageStamp.jsx';

export function LetterCard({ letter, variant = 'default' }) {
  const isFinal = variant === 'final';
  const cardClass = isFinal ? 'letter-card letter-card--final' : 'letter-card';

  return (
    <article className={cardClass}>
      <div className="letterhead">
        <div className="letter-meta">
          <p className="eyebrow">
            {isFinal ? 'The final letter' : letter.dateLabel || 'The morning letter'}
          </p>
          <h2 className="letter-number">{letter.numberLabel}</h2>
          {letter.theme ? <p className="letter-theme">{letter.theme}</p> : null}
        </div>
        <PostageStamp
          variant={isFinal ? 'final' : 'default'}
          label={isFinal ? '365' : 'POST'}
          icon={isFinal ? <HeartIcon size={26} /> : <SunIcon size={26} />}
        />
      </div>

      <p className="letter-salutation">{letter.salutation}</p>
      <blockquote className="letter-quote">{letter.quote}</blockquote>
      {letter.author ? <p className="letter-author">— {letter.author}</p> : null}
      <p className="letter-body">{letter.body}</p>
      <p className="letter-signoff">{letter.signoff}</p>
      {isFinal && letter.closingLine ? (
        <p className="letter-closing-line">{letter.closingLine}</p>
      ) : null}
    </article>
  );
}
