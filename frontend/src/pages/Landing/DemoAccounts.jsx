import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartIcon } from '../../components/icons/HeartIcon';
import { CopyIcon } from '../../components/icons/CopyIcon';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { DEMO_PAIRS, DEMO_SOLO, DEMO_PASSWORD } from './demoAccountsData';

function AccountChip({ account }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(account.username);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard API unavailable (e.g. insecure context) - nothing to do
    }
  };

  return (
    <div className="matcha-landing__account">
      <span className="matcha-landing__account-name">{account.firstName}</span>
      <span className="matcha-landing__account-username-row">
        <span className="matcha-landing__account-username">@{account.username}</span>
        <button
          type="button"
          className="matcha-landing__account-copy"
          onClick={handleCopy}
          aria-label={`Copy username @${account.username}`}
          title={copied ? 'Copied!' : 'Copy username'}
        >
          <CopyIcon size={14} />
        </button>
        {copied && <span className="matcha-landing__account-copied">Copied!</span>}
      </span>
      <span className="matcha-landing__account-city">{account.city}</span>
    </div>
  );
}

export function DemoAccounts() {
  const reduced = useReducedMotion();

  return (
    <section id="demo-accounts" className="matcha-landing__section matcha-landing__demo">
      <div className="container">
        <h2 className="matcha-landing__section-title">Try it yourself.</h2>
        <p className="matcha-landing__demo-intro">
          Ten real seeded accounts, all using the password{' '}
          <code className="matcha-landing__code">{DEMO_PASSWORD}</code>. Log
          into any two paired accounts below to test chat instantly, both
          already like each other back.
        </p>

        <div className="matcha-landing__demo-pairs">
          {DEMO_PAIRS.map(([a, b], i) => (
            <motion.div
              key={a.username}
              className="matcha-landing__demo-pair"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <AccountChip account={a} />
              <HeartIcon size={18} className="matcha-landing__demo-heart" />
              <AccountChip account={b} />
            </motion.div>
          ))}
        </div>

        <p className="matcha-landing__demo-solo-label">
          A few more, unmatched, for testing Browse and Search.
        </p>
        <div className="matcha-landing__demo-solo-grid">
          {DEMO_SOLO.map((account, i) => (
            <motion.div
              key={account.username}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <AccountChip account={account} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
