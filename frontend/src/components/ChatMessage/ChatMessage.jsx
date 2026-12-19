import { useEffect, useState } from 'react';
import { User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import styles from './ChatMessage.module.css';

function AnimatedAssistantMessage({ content }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    // Speed: ~12ms per character (~80 chars/sec)
    const timer = setInterval(() => {
      i++;
      setDisplayed(content.slice(0, i));
      if (i >= content.length) {
        clearInterval(timer);
        setDone(true);
      }
    }, 12);
    return () => clearInterval(timer);
  }, [content]);

  return (
    <div className={styles.markdownBody}>
      <ReactMarkdown>{displayed}</ReactMarkdown>
      {!done && <span className={styles.cursor} />}
    </div>
  );
}

export default function ChatMessage({ role, content, animate }) {
  return (
    <div className={`${styles.message} ${styles[role]}`}>
      <div className={`${styles.avatar} ${styles[role]}`}>
        {role === 'user' ? (
          <User size={18} color='white' />
        ) : (
          <Bot size={18} color='white' />
        )}
      </div>
      <div className={styles.content}>
        {role === 'user' ? (
          content
        ) : animate ? (
          <AnimatedAssistantMessage content={content} />
        ) : (
          <div className={styles.markdownBody}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
