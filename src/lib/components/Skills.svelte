<script lang="ts">
  import { skillGroups } from "$lib/content/skills";
  import { revealItems } from "$lib/motion/ui";
</script>

<section class="skills-section section" id="skills" lang="en" aria-labelledby="skills-heading">
  <div class="shell">
    <div class="section-heading">
      <h2 id="skills-heading">Skills &amp; Tools</h2>
    </div>

    <div class="skill-groups" use:revealItems>
      {#each skillGroups as group (group.name)}
        <section data-reveal>
          <h3>{group.name}</h3>
          <ul>
            {#each group.skills as skill (skill.name)}
              <li>
                <img src={`/skills/${skill.icon}`} alt="" loading="lazy" width="20" height="20" />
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
    border-block: 1px solid var(--line);
    background: #ebe4d9;
  }

  .skill-groups {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .skill-groups section {
    padding: clamp(1.15rem, 3vw, 1.75rem);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
  }

  h3 {
    margin: 0 0 1rem;
    font-size: 1.2rem;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    padding: 0.33rem 0.6rem;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    font-size: 0.875rem;
  }

  @media (max-width: 40rem) {
    .skill-groups {
      grid-template-columns: 1fr;
    }
  }
</style>
