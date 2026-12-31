(() => {
  const { fold } = Atlas;

  class MonsterCatalogue {
    constructor({ monsters, art, links, related, kinds, covers, emblems }) {
      this.monsters = monsters;
      this.kinds = kinds;
      this.regions = [...new Set(monsters.map((monster) => monster.region))];
      this.art = art;
      this.links = links;
      this.related = related;
      this.covers = covers;
      this.emblems = emblems;
      this.byId = new Map(monsters.map((monster) => [monster.id, monster]));
      this.searchText = new Map(
        monsters.map((monster) => [
          monster,
          fold(
            [
              monster.name,
              monster.aka,
              monster.region,
              monster.culture,
              kinds[monster.kind],
              monster.look,
              monster.short,
              monster.title,
              ...monster.story,
            ].join(' '),
          ),
        ]),
      );
      this.collator = new Intl.Collator('en');
    }

    find(id) {
      return this.byId.get(id);
    }

    picturesFor(monster) {
      return this.art[monster.id] || [];
    }

    linksFor(monster) {
      return this.links[monster.id] || [];
    }

    search({ query = '', region = '', kind = '', order = 'place' } = {}) {
      const words = fold(query).split(/\s+/).filter(Boolean);
      const monsters = this.monsters.filter(
        (monster) =>
          (!region || monster.region === region) &&
          (!kind || monster.kind === kind) &&
          words.every((word) => {
            const text = ' ' + this.searchText.get(monster);
            return text.includes(word.length < 4 ? ' ' + word : word);
          }),
      );

      if (order === 'name') monsters.sort((a, b) => this.collator.compare(a.name, b.name));
      if (order === 'old') monsters.sort((a, b) => (a.age ?? 9999) - (b.age ?? 9999));
      if (words.length) {
        const phrase = words.join(' ');
        monsters.sort((a, b) => Number(fold(b.name).includes(phrase)) - Number(fold(a.name).includes(phrase)));
      }
      return monsters;
    }

    countInRegion(region) {
      return region ? this.monsters.filter((monster) => monster.region === region).length : this.monsters.length;
    }

    neighboursOf(monster) {
      const index = this.monsters.indexOf(monster);
      return {
        previous: this.monsters[(index + this.monsters.length - 1) % this.monsters.length],
        next: this.monsters[(index + 1) % this.monsters.length],
      };
    }

    // Pairs work both ways. Real kin come first, then lookalikes.
    relatedTo(monster) {
      return this.related
        .filter(([, a, b]) => a === monster.id || b === monster.id)
        .map(([type, a, b, why]) => ({ type, why, monster: this.find(a === monster.id ? b : a) }))
        .sort((a, b) => Number(b.type === 'kin') - Number(a.type === 'kin'));
    }

    sameRegionAs(monster, { except = [], limit = 4 } = {}) {
      return this.monsters
        .filter(
          (candidate) => candidate !== monster && candidate.region === monster.region && !except.includes(candidate),
        )
        .sort((a, b) => Number(b.kind === monster.kind) - Number(a.kind === monster.kind))
        .slice(0, limit);
    }

    pictureWall({ region = '', kind = '' } = {}) {
      const monsters = this.monsters.filter(
        (monster) => (!region || monster.region === region) && (!kind || monster.kind === kind),
      );
      const wall = [];
      for (let index = 0; monsters.some((monster) => this.picturesFor(monster)[index]); index++) {
        for (const monster of monsters) {
          const picture = this.picturesFor(monster)[index];
          if (picture) wall.push([monster, picture]);
        }
      }
      return wall;
    }

    randomOtherThan(id) {
      const alternatives = this.monsters.filter((monster) => monster.id !== id);
      return alternatives[(Math.random() * alternatives.length) | 0];
    }
  }

  Object.assign(Atlas, { MonsterCatalogue });
})();
