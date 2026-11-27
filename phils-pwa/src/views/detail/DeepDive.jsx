import React, { useState } from 'react';
import { Eyebrow } from '../../components/common/Eyebrow';
import { Icon } from '../../components/common/Icon';

const P = ({ children, className = '' }) =>
  children ? <p className={className}>{children}</p> : null;

function SubSection({ title, text }) {
  return text ? (
    <div className="subsection">
      <h4>{title}</h4>
      <P>{text}</P>
    </div>
  ) : null;
}

function SectionHeader({ number, children }) {
  return (
    <header className="section-heading">
      <Eyebrow>SECTION {number}</Eyebrow>
      <h3>{children}</h3>
    </header>
  );
}

function Callout({ title, children, plain = false }) {
  return children ? (
    <aside className={`callout ${plain ? 'plain' : ''}`}>
      <Eyebrow>{title}</Eyebrow>
      <p>{children}</p>
    </aside>
  ) : null;
}

function BulletList({ items, question = false }) {
  return items?.length ? (
    <ul className={question ? 'question-list' : ''}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  ) : null;
}

function PrincipleCard({ p, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="principle panel">
      <button
        className="principle-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <div className="principle-title">
          <span className="number">{String(index + 1).padStart(2, '0')}</span>
          <h4>{p.name}</h4>
          <span className="chevron">{expanded ? '▲' : '▼'}</span>
        </div>
        <P>{p.explanation}</P>
        {p.reasoning && <P className="reasoning">Reasoning: {p.reasoning}</P>}
      </button>

      {expanded && (
        <div className="principle-more">
          {p.example && (
            <div className="concrete">
              <Eyebrow>CONCRETE EXAMPLE</Eyebrow>
              <P>{p.example}</P>
            </div>
          )}
          {p.counter_case && (
            <P className="italic">Counter-case / Edge case: {p.counter_case}</P>
          )}
          {p.common_misunderstanding && (
            <P className="faint">
              Common Misunderstanding: {p.common_misunderstanding}
            </P>
          )}
          {p.relation_to_other_principles && (
            <p className="connection">
              Connection: {p.relation_to_other_principles}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function ThinkerCard({ p, onOpen }) {
  return (
    <article className="thinker panel">
      <div className="thinker-head">
        <div>
          <h4>{p.name}</h4>
          <P className="role">{p.role}</P>
        </div>
        {p.era && <span className="era">{p.era}</span>}
      </div>
      <P>{p.biographical_context}</P>
      {p.specific_contribution && (
        <P className="contribution">Contribution: {p.specific_contribution}</P>
      )}
      {p.quote && <P className="thinker-quote">&quot;{p.quote}&quot;</P>}
      {p.link_id && (
        <button className="thinker-link" onClick={() => onOpen(p.link_id)}>
          Explore {p.name}&apos;s ideas <Icon name="arrow_forward" size={13} />
        </button>
      )}
    </article>
  );
}

function ScenarioCard({ s }) {
  return (
    <article className="scenario panel">
      <h4>{s.title}</h4>
      <P className="italic">{s.context}</P>
      <ol>
        {s.application_steps?.map((step, i) => (
          <li key={i}>
            <span>{i + 1}</span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <P className="scenario-reflection">{s.reflection}</P>
    </article>
  );
}

export function DeepDive({ d, onOpen }) {
  const w = d.what;
  const o = d.origin;
  const c = d.critical;
  const l = d.life;

  return (
    <>
      <section className="article-section">
        <SectionHeader number="01">What is {d.title}?</SectionHeader>
        <Callout title="Central Question">{w.central_question}</Callout>
        <P>{w.summary || d.detailed_description}</P>
        <SubSection title="How It Works" text={w.how_it_works} />
        {w.introductory_example && (
          <aside className="intro-example panel">
            <Eyebrow>INTRODUCTORY EXAMPLE</Eyebrow>
            <P>{w.introductory_example}</P>
          </aside>
        )}
        <SubSection title="Why This Idea Matters" text={w.importance} />
        {w.misconceptions?.length > 0 && (
          <aside className="misconceptions panel">
            <Eyebrow>
              <Icon name="warning_amber" size={18} /> COMMON MISCONCEPTIONS
            </Eyebrow>
            {w.misconceptions.map((m, i) => (
              <p key={i}>
                <span>✕</span>
                {m}
              </p>
            ))}
          </aside>
        )}
        {w.questions_to_consider?.length > 0 && (
          <aside className="questions">
            <Eyebrow>
              <Icon name="help_outline" size={18} /> QUESTIONS TO CONSIDER
            </Eyebrow>
            <BulletList items={w.questions_to_consider} question />
          </aside>
        )}
      </section>

      <section className="article-section">
        <SectionHeader number="02">Origin &amp; Historical Context</SectionHeader>
        {o.era_and_location && (
          <span className="location">📍 {o.era_and_location}</span>
        )}
        <P>{o.summary || d.origin_context}</P>
        <SubSection
          title="Historical Circumstances"
          text={o.historical_circumstances}
        />
        <Callout title="The Motivating Crisis" plain>
          {o.motivating_problem}
        </Callout>
        {o.earlier_influences?.length > 0 && (
          <div className="subsection">
            <h4>Earlier Influences &amp; Traditions</h4>
            <BulletList items={o.earlier_influences} />
          </div>
        )}
        <SubSection
          title="Evolution Over Time"
          text={o.evolution_and_development}
        />
        <SubSection title="Legacy & Influence Today" text={o.historical_legacy} />
      </section>

      <section className="article-section">
        <SectionHeader number="03">Core Principles</SectionHeader>
        <div className="article-cards">
          {d.principles.map((p, i) => (
            <PrincipleCard p={p} index={i} key={i} />
          ))}
        </div>
      </section>

      {c && (
        <section className="article-section">
          <SectionHeader number="04">
            Critical Perspectives &amp; Debates
          </SectionHeader>
          <div className="debates panel">
            {c.proponent_arguments && (
              <>
                <Eyebrow>WHAT PROPONENTS ARGUE</Eyebrow>
                <P>{c.proponent_arguments}</P>
              </>
            )}
            <hr />
            {c.critic_arguments && (
              <>
                <Eyebrow>WHAT CRITICS ARGUE</Eyebrow>
                <P>{c.critic_arguments}</P>
              </>
            )}
          </div>
          {c.limitations_and_objections?.length > 0 && (
            <div className="subsection">
              <h4>Important Objections &amp; Vulnerabilities</h4>
              <BulletList items={c.limitations_and_objections} />
            </div>
          )}
          <SubSection
            title="How Proponents Respond"
            text={c.response_to_objections}
          />
          <SubSection
            title="What Remains Unresolved"
            text={c.unresolved_debates}
          />
        </section>
      )}

      <section className="article-section">
        <SectionHeader number={c ? '05' : '04'}>Key Thinkers</SectionHeader>
        <div className="article-cards">
          {d.thinkers.map((p, i) => (
            <ThinkerCard key={i} p={p} onOpen={onOpen} />
          ))}
        </div>
      </section>

      <section className="article-section">
        <SectionHeader number={c ? '06' : '05'}>In Everyday Life</SectionHeader>
        <P>{l.summary || d.everyday_example}</P>
        <div className="article-cards">
          {l.scenarios?.map((s, i) => (
            <ScenarioCard s={s} key={i} />
          ))}
        </div>
        {l.common_mistakes?.length > 0 && (
          <aside className="panel">
            <Eyebrow>COMMON MISAPPLICATIONS</Eyebrow>
            <BulletList items={l.common_mistakes} />
          </aside>
        )}
        <SubSection title="Crucial Limitations" text={l.limitations} />
      </section>

      <section className="article-section">
        <SectionHeader number={c ? '07' : '06'}>Connected Ideas</SectionHeader>
        <div className="article-cards">
          {d.connected.map((item, i) => (
            <button
              className="connected panel"
              key={i}
              onClick={() => onOpen(item.id, item.title)}
            >
              <div className="connected-top">
                <Eyebrow>{item.type}</Eyebrow>
                {item.relationship_type && (
                  <span className="era">{item.relationship_type}</span>
                )}
              </div>
              <h4>{item.title}</h4>
              <P>{item.explanation}</P>
              <span className="explore-connected">
                Explore {item.title} <Icon name="arrow_forward" size={13} />
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
