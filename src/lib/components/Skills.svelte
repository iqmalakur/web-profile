<script lang="ts">
  import { skillGroups } from "$lib/content/skills";
  import { revealItems } from "$lib/motion/ui";
</script>

<section class="skills-section section" id="skills" lang="en" aria-labelledby="skills-heading">
  <div class="shell">
    <div class="section-heading">
      <h2 id="skills-heading">Skills &amp; Tools<span aria-hidden="true">.</span></h2>
    </div>

    <div class="skill-groups" use:revealItems>
      {#each skillGroups as group (group.name)}
        <section data-reveal>
          <h3>{group.name}</h3>
          <ul>
            {#each group.skills as skill (skill.name)}
              <li>
                <img src={`/skills/${skill.icon}`} alt="" loading="lazy" width="28" height="28" />
                <span>{skill.name}</span>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
  </div>
</section>

<style>
  .skills-section {
    border-top: 1px solid var(--line);
    background: #efe9e0;
  }

  h2 span {
    color: var(--copper);
  }

  .skill-groups section {
    display: grid;
    grid-template-columns: 30% 1fr;
    gap: 1.25rem;
    padding-block: clamp(1.5rem, 2.1vw, 2rem);
    border-top: 1px solid var(--line);
  }

  .skill-groups section:last-child {
    padding-bottom: 0;
  }

  h3 {
    margin: 0;
    font-size: clamp(1.15rem, 1.8vw, 1.55rem);
    letter-spacing: -0.035em;
    line-height: 1.25;
    font-weight: 650;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(1rem, 1.7vw, 1.5rem) 0.75rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  li {
    display: flex;
    justify-self: start;
    align-items: center;
    gap: 0.65em;
    font-size: clamp(0.9rem, 1.32vw, 1.1rem);
    color: var(--muted);
    line-height: 1.3;
  }

  li img {
    width: 1.6em;
    height: 1.6em;
    object-fit: contain;
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    li img {
      transition: transform 180ms ease-out;
    }

    li:hover img {
      transform: translateY(-2px) rotate(-6deg) scale(1.1);
    }
  }

  @media (max-width: 54rem) {
    .skill-groups section {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 40rem) {
    ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
