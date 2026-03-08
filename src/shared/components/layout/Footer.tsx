/**
 * Footer component with smooth animations and theme colors
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

// React Icons
import { CgFacebook } from 'react-icons/cg';
import { BsInstagram, BsLinkedin, BsTwitter } from 'react-icons/bs';
import { SlArrowUp } from 'react-icons/sl';

const Footer: React.FC = () => {
  const [isScrolling, setIsScrolling] = useState(false);
  const { t } = useTranslation('common');

  const scrollToTop = () => {
    setIsScrolling(true);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
    setTimeout(() => setIsScrolling(false), 1000);
  };

  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: CgFacebook, label: t('footer.social.facebook'), url: '#' },
    { icon: BsTwitter, label: t('footer.social.twitter'), url: '#' },
    { icon: BsInstagram, label: t('footer.social.instagram'), url: '#' },
    { icon: BsLinkedin, label: t('footer.social.linkedin'), url: '#' },
  ];

  const appName = t('app.name');

  return (
    <div>
      <style>{`
        .footer-container {
          --shadow-soft: oklch(from var(--foreground) l c h / 0.15);
          --shadow-medium: oklch(from var(--foreground) l c h / 0.2);
          background: var(--card);
          border-top: 1px solid var(--border);
          transition: all ease-in-out 0.3s;
          position: relative;
          overflow: hidden;
        }

        .footer-content {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 20px;
          padding-top: 2rem;
          padding-bottom: 8rem;
          position: relative;
          z-index: 20;
          animation: slideInUp 0.6s ease-out;
        }

        .footer-logo {
          width: 150px;
          animation: bounceIn 0.6s ease-out;
          transition: transform 0.3s ease-in-out;
        }

        .footer-logo:hover {
          transform: scale(1.05) rotate(2deg);
        }

        .footer-description {
          font-size: 0.95rem;
          text-align: center;
          color: var(--foreground);
          max-width: 500px;
          line-height: 1.6;
          animation: fadeIn 0.8s ease-out 0.2s both;
        }

        .footer-contact-btn {
          background: linear-gradient(135deg, var(--primary), var(--primary));
          color: var(--primary-foreground);
          padding: 0.75rem 1.5rem;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.95rem;
          transition: all ease-in-out 0.3s;
          box-shadow: 0 4px 12px 0 var(--shadow-soft);
          animation: slideInDown 0.6s ease-out 0.3s both;
        }

        .footer-contact-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 20px 0 var(--shadow-medium);
          background: linear-gradient(135deg, var(--primary), var(--primary));
          filter: brightness(1.1);
        }

        .footer-contact-btn:active {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px 0 var(--shadow-soft);
        }

        .social-links {
          display: flex;
          gap: 15px;
          margin-top: 1rem;
        }

        .social-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9999px;
          background: var(--muted);
          color: var(--foreground);
          cursor: pointer;
          transition: all ease-in-out 0.3s;
          border: 2px solid transparent;
          font-size: 1.2rem;
          animation: popIn 0.4s ease-out 0.4s both;
        }

        .social-icon:nth-child(1) {
          animation-delay: 0.4s;
        }

        .social-icon:nth-child(2) {
          animation-delay: 0.5s;
        }

        .social-icon:nth-child(3) {
          animation-delay: 0.6s;
        }

        .social-icon:nth-child(4) {
          animation-delay: 0.7s;
        }

        .social-icon:hover {
          background: var(--primary);
          color: var(--primary-foreground);
          transform: translateY(-5px) scale(1.1);
          border-color: var(--primary);
          box-shadow: 0 4px 12px 0 var(--shadow-medium);
        }

        .social-icon:active {
          transform: translateY(-2px) scale(1.05);
        }

        .footer-bottom {
          position: absolute;
          bottom: 12px;
          left: 0;
          right: 0;
          padding: 0 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 30;
        }

        .footer-copyright {
          font-size: 0.85rem;
          color: var(--muted-foreground);
          animation: fadeIn 0.8s ease-out 0.8s both;
        }

        .scroll-to-top {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px;
          border-radius: 9999px;
          border: 2px solid var(--border);
          cursor: pointer;
          font-size: 1.25rem;
          color: var(--muted-foreground);
          transition: all ease-in-out 0.3s;
          background: var(--card);
          animation: slideInUp 0.6s ease-out 0.8s both;
        }

        .scroll-to-top:hover {
          border-color: var(--primary);
          color: var(--primary);
          background: var(--primary);
          background: linear-gradient(135deg, var(--primary), var(--primary));
          color: var(--primary-foreground);
          transform: translateY(-3px);
          box-shadow: 0 4px 12px 0 var(--shadow-soft);
        }

        .scroll-to-top:active {
          transform: translateY(-1px);
        }

        .scroll-to-top.scrolling {
          animation: slideInUp 0.6s ease-out;
        }

        .footer-bg-decoration {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 10;
          border-radius: 0 0 12px 12px;
          opacity: 0.5;
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.8) rotate(-5deg);
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0) rotate(-180deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        dark .footer-container {
          background: var(--card);
        }
      `}
      </style>

      <footer className="footer-container w-full rounded-t-xl">
        <div className="footer-content">
          <img
            src="https://i.ibb.co/ZHYQ04D/footer-logo.png"
            alt={t('footer.logoAlt', { appName })}
            className="footer-logo"
          />

          <p className="footer-description">
            {t('footer.description', { appName })}
          </p>

          <button className="footer-contact-btn">{t('footer.contactUs')}</button>

          <div className="social-links">
            {socialLinks.map((social, index) => {
              const Icon = social.icon;
              return (
                <a
                  key={index}
                  href={social.url}
                  className="social-icon"
                  aria-label={social.label}
                  title={social.label}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} {appName}. {t('footer.rightsReserved')}
          </p>

          <button
            onClick={scrollToTop}
            className={`scroll-to-top ${isScrolling ? 'scrolling' : ''}`}
            aria-label={t('footer.scrollToTop')}
            title={t('footer.backToTop')}
          >
            <SlArrowUp />
          </button>
        </div>

        <img
          src="https://i.ibb.co/zNk7XT4/Rectangle-97.png"
          alt={t('footer.backgroundDecoration')}
          className="footer-bg-decoration"
        />
        <img
          src="https://i.ibb.co/0mp2FwS/Rectangle-95.png"
          alt={t('footer.backgroundDecoration')}
          className="footer-bg-decoration"
        />
      </footer>
    </div>
  );
};

export default Footer;
