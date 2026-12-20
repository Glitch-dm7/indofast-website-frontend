"use client";
import { useState, useId } from "react";
import type { Leader } from "./leaders";
import styles from "./LeaderCard.module.css";

export function LeaderCard({ leader }: { leader: Leader }) {
  const [hover, setHover] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const open = !!leader.bio && (expanded || hover);
  return (
    <article
      className={styles.card}
      data-motion="leader-biography"
      data-open={open}
      onPointerEnter={(e) => {
        if (
          e.pointerType === "mouse" &&
          matchMedia("(min-width:810px)").matches
        )
          setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setExpanded(false);
          setHover(false);
        }
      }}
      onClick={(e) => {
        if (
          leader.bio &&
          !(e.target as HTMLElement).closest("a,button") &&
          matchMedia("(max-width:809.98px), (hover:none)").matches
        )
          setExpanded(!expanded);
      }}
    >
      <img
        className={styles.photo}
        src={leader.photo}
        style={{ objectPosition: leader.position }}
        alt={leader.name}
        loading="lazy"
      />
      <div className={styles.details}>
        <h3>{leader.name}</h3>
        <p className={styles.role}>{leader.role}</p>
        {leader.linkedin && (
          <a
            className={styles.linkedin}
            href={leader.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={leader.name + " on LinkedIn"}
          >
            <img
              src="/media/about/linkedin.svg"
              alt=""
              width={16}
              height={16}
            />
          </a>
        )}
        {leader.bio && (
          <div id={id} aria-hidden={!open} className={styles.biography}>
            <div>
              <p>{leader.bio}</p>
            </div>
          </div>
        )}
      </div>
      {leader.bio && (
        <button
          aria-controls={id}
          aria-label={"Biography of " + leader.name}
          aria-expanded={open}
          className={styles.toggle}
          onClick={() => {
            setExpanded(!open);
            setHover(false);
          }}
        >
          <img
            width={24}
            height={24}
            src="/media/about/disclosure.svg"
            alt=""
            style={{ transform: open ? "rotate(180deg)" : undefined }}
          />
        </button>
      )}
    </article>
  );
}
