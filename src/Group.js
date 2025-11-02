function elementToString(el) {
  if (Array.isArray(el)) return el.join(",");
  return el.toString();
}

class Group {
  constructor(elements, cayleyTable, name = "Unnamed Group") {
    this.elements = elements; // List of group elements
    this.cayleyTable = this.buildCayleyTable(cayleyTable); // Build the Cayley table
    this.name = name;
    this.identity = this.findIdentity();
    this.isPredefined = false;
  }

  // Build the Cayley table (multiplication table)
  buildCayleyTable(cayleyTable) {
    const table = {};
    this.elements.forEach((element, i) => {
      table[element] = {};
      this.elements.forEach((el, j) => {
        table[element][el] = cayleyTable[i][j];
      });
    });
    return table;
  }

  // Multiply two elements based on the Cayley table
  multiply(a, b) {
    return this.cayleyTable[a][b];
  }

  // Check if the group is abelian
  isAbelian() {
    for (let a of this.elements) {
      for (let b of this.elements) {
        // Handle elements as lists/tuples and perform component-wise addition modulo 2
        const result1 = this.multiply(a, b);
        const result2 = this.multiply(b, a);

        if (!this.areEqual(result1, result2)) {
          return false; // Not abelian if any pair doesn't commute
        }
      }
    }
    return true; // Abelian if all pairs commute
  }

  // Check if the group is cyclic
  isCyclic() {
    const { elements, cayleyTable } = this;
    // A group is cyclic if there is an element that generates all others
    // for groups with tuple elements, we need to handle the generation process component-wise
    for (let i = 0; i < elements.length; i++) {
      let generated = [elements[i]];
      let current = elements[i];
      let hasCycle = false;

      // Check if the element generates all others by repeatedly multiplying
      while (generated.length < elements.length) {
        current = this.multiply(current, elements[i]); // Component-wise multiplication
        if (generated.some((el) => this.areEqual(el, current))) {
          hasCycle = true;
          break; // Loop detected, not cyclic
        }
        generated.push(current);
      }

      if (generated.length === elements.length && !hasCycle) {
        return true; // If all elements are generated, it's cyclic
      }
    }
    return false; // No element can generate all others, not cyclic
  }

  // Find the identity element
  findIdentity() {
    for (let e of this.elements) {
      if (
        this.elements.every(
          (x) =>
            this.areEqual(this.multiply(e, x), x) &&
            this.areEqual(this.multiply(x, e), x)
        )
      ) {
        return e; // Identity element found
      }
    }
    throw new Error("No identity element found in the Cayley table.");
  }

  findInverse(element) {
    const identityStr = elementToString(this.identity);
    const elementStr = elementToString(element);

    for (let x of this.elements) {
      const prod1 = this.multiply(element, x);
      const prod2 = this.multiply(x, element);

      if (
        elementToString(prod1) === identityStr &&
        elementToString(prod2) === identityStr
      ) {
        return x;
      }
    }
    throw new Error(`No inverse found for element ${elementStr}.`);
  }

  // isSubgroup: accepts Set or Group object, convert Group to Set
  isSubgroup(subset) {
    let subsetSet;
    if (subset instanceof Set) {
      subsetSet = subset;
    } else if (subset.elements) {
      // If a Group object
      subsetSet = new Set(subset.elements);
    } else {
      throw new Error("isSubgroup expects a Set or Group object.");
    }

    if (!subsetSet.has(this.identity)) return false;
    for (let [a, b] of this.cartesianProduct(subsetSet, subsetSet)) {
      if (!subsetSet.has(this.multiply(a, b))) return false;
    }
    for (let a of subsetSet) {
      if (!subsetSet.has(this.findInverse(a))) return false;
    }
    return true;
  }

  // Cartesian product of two sets
  cartesianProduct(setA, setB) {
    const product = [];
    for (let a of setA) {
      for (let b of setB) {
        product.push([a, b]);
      }
    }
    return product;
  }

  // Get all subsets of the group
  getAllSubsets(elements) {
    const subsets = [];
    for (let r = 1; r <= elements.length; r++) {
      const combinations = this.combinations(elements, r);
      combinations.forEach((comb) => subsets.push(comb));
    }
    return subsets;
  }

  // Get combinations of a given size from an array
  combinations(arr, size) {
    const result = [];
    const f = function (prefix, i) {
      if (prefix.length === size) {
        result.push(prefix);
        return;
      }
      for (let j = i; j < arr.length; j++) {
        f(prefix.concat(arr[j]), j + 1);
      }
    };
    f([], 0);
    return result;
  }
  // Helper: Build Cayley table restricted to a subgroup's elements
  buildSubgroupCayleyTable(subgroupElements) {
    const size = subgroupElements.length;
    const table = [];

    for (let i = 0; i < size; i++) {
      table[i] = [];
      for (let j = 0; j < size; j++) {
        const prod = this.multiply(subgroupElements[i], subgroupElements[j]);

        // Find index of prod in subgroupElements
        const index = subgroupElements.findIndex((el) =>
          this.areEqual(el, prod)
        );
        if (index === -1) {
          throw new Error("Element outside subgroup found in product.");
        }
        table[i][j] = index;
      }
    }

    return table;
  }

  // Helper: Build Cayley table for subgroup elements, returning actual elements (not indexes)
  buildRestrictedCayleyTable(subgroupElements) {
    const size = subgroupElements.length;
    const table = [];

    for (let i = 0; i < size; i++) {
      table[i] = [];
      for (let j = 0; j < size; j++) {
        const prod = this.multiply(subgroupElements[i], subgroupElements[j]);

        // Find prod's index in subgroupElements
        const index = subgroupElements.findIndex((el) =>
          this.areEqual(el, prod)
        );
        if (index === -1) {
          throw new Error("Element outside subgroup found in product.");
        }

        // Store the actual element (not index)
        table[i][j] = prod;
      }
    }

    return table;
  }

  findSubgroups() {
    const subgroups = [];
    const subsets = this.getAllSubsets(this.elements);

    subsets.forEach((subset) => {
      const setSubset = new Set(subset);
      if (this.isSubgroup(setSubset)) {
        try {
          const subElements = subset;
          const subTable = this.buildRestrictedCayleyTable(subElements);

          subgroups.push({ elements: subElements, cayleyTable: subTable });
        } catch {
          // Ignore invalid subgroup
        }
      }
    });

    return subgroups;
  }

  // Find the center of the group
  findCenter() {
    const center = [];
    for (const z of this.elements) {
      let commutesWithAll = true;
      for (const g of this.elements) {
        const zg = this.multiply(z, g);
        const gz = this.multiply(g, z);
        if (!this.areEqual(zg, gz)) {
          commutesWithAll = false;
          break;
        }
      }
      if (commutesWithAll) center.push(z);
    }
    return center;
  }

  isNormal(subgroup) {
    let subgroupSet;
    if (subgroup instanceof Set) {
      // Convert elements to JSON strings for membership check
      subgroupSet = new Set([...subgroup].map((el) => JSON.stringify(el)));
    } else if (subgroup.elements) {
      subgroupSet = new Set(subgroup.elements.map((el) => JSON.stringify(el)));
    } else {
      throw new Error("isNormal expects a Set or Group object.");
    }

    // Helper to check membership using JSON strings
    const hasInSubgroup = (elem) => {
      const elemStr = JSON.stringify(elem);
      return subgroupSet.has(elemStr);
    };

    for (let g of this.elements) {
      const gInv = this.findInverse(g);
      for (let nStr of subgroupSet) {
        const n = JSON.parse(nStr);
        const conj = this.multiply(this.multiply(gInv, n), g);
        if (!hasInSubgroup(conj)) {
          return false; // Conjugate leaves subgroup → not normal
        }
      }
    }

    return true;
  }

  findNormalSubgroups() {
    const normalSubgroups = [];
    const subgroups = this.findSubgroups();

    subgroups.forEach((subgroup) => {
      if (this.isNormal(subgroup)) {
        normalSubgroups.push(subgroup);
      }
    });

    return normalSubgroups;
  }

  isNormalSubgroup(subgroup) {
    const H = new Set(subgroup.elements);

    // Helper: find inverse of an element
    const findInverse = (element) => {
      for (const candidate of this.elements) {
        if (
          this.operation(element, candidate) === this.identity &&
          this.operation(candidate, element) === this.identity
        ) {
          return candidate;
        }
      }
      return null; // Should not happen for valid group elements
    };

    for (const g of this.elements) {
      const gInv = findInverse(g);
      if (!gInv) throw new Error(`Inverse not found for element ${g}`);

      for (const h of H) {
        const gh = this.operation(g, h);
        const conjugate = this.operation(gh, gInv);
        if (!H.has(conjugate)) {
          return false; // conjugate not in subgroup
        }
      }
    }

    return true;
  }

  // Get the conjugacy classes of the group
  findConjugacyClasses() {
    const classes = [];
    const visited = new Set();

    for (const g of this.elements) {
      // Use your helper areEqual for comparison since elements might be arrays
      // We’ll store visited elements as strings for easy comparison
      const gStr = JSON.stringify(g);
      if (visited.has(gStr)) continue;

      const conjugacyClass = new Set();

      for (const x of this.elements) {
        const xInv = this.findInverse(x);
        const conjugate = this.multiply(this.multiply(x, g), xInv);

        // Convert conjugate to string for Set membership check
        conjugacyClass.add(JSON.stringify(conjugate));
      }

      // Add all conjugacy class elements to visited
      conjugacyClass.forEach((elStr) => visited.add(elStr));

      // Convert strings back to original elements
      const classElements = Array.from(conjugacyClass).map((str) =>
        JSON.parse(str)
      );

      classes.push(classElements);
    }

    return classes;
  }

  // Compute the order of an element
  elementOrder(element) {
    let current = element;
    let order = 1;
    while (!this.areEqual(current, this.identity)) {
      current = this.multiply(current, element);
      order++;
      if (order > this.elements.length) {
        // Just in case, to prevent infinite loop if no order found
        throw new Error(
          "Element order computation failed (loop limit exceeded)."
        );
      }
    }
    return order;
  }

  // Compute the commutator of two elements: [a,b] = a^{-1} b^{-1} a b
  computeCommutator(a, b) {
    const aInv = this.findInverse(a);
    const bInv = this.findInverse(b);
    return this.multiply(this.multiply(this.multiply(aInv, bInv), a), b);
  }

  // Generate the subgroup from a given set of generators (closure under multiplication and inverses)
  generateSubgroupFromGenerators(generators) {
    const subgroup = new Set(generators.map((el) => JSON.stringify(el)));
    let added = true;

    while (added) {
      added = false;
      const currentElements = Array.from(subgroup).map((s) => JSON.parse(s));

      for (let x of currentElements) {
        for (let y of currentElements) {
          // multiply x*y
          const prod = this.multiply(x, y);
          const prodStr = JSON.stringify(prod);
          if (!subgroup.has(prodStr)) {
            subgroup.add(prodStr);
            added = true;
          }

          // add inverse of x
          const xInv = this.findInverse(x);
          const xInvStr = JSON.stringify(xInv);
          if (!subgroup.has(xInvStr)) {
            subgroup.add(xInvStr);
            added = true;
          }
        }
      }
    }

    return new Set(Array.from(subgroup).map((s) => JSON.parse(s)));
  }

  // Find the commutator (derived) subgroup of the group
  findCommutatorSubgroup() {
    const commutators = [];

    for (const a of this.elements) {
      for (const b of this.elements) {
        commutators.push(this.computeCommutator(a, b));
      }
    }

    return this.generateSubgroupFromGenerators(commutators);
  }

  // Check if two elements are in the same coset of normal subgroup N
  areInSameCoset(a, b, N) {
    // aN = bN <=> a^{-1}b in N
    const aInv = this.findInverse(a);
    const aInvb = this.multiply(aInv, b);
    // N is a Set of elements
    for (let n of N) {
      if (this.areEqual(n, aInvb)) return true;
    }
    return false;
  }

  // Generate distinct cosets of normal subgroup N
  generateCosets(N) {
    const cosets = [];
    const assigned = new Set();

    for (const g of this.elements) {
      const gStr = JSON.stringify(g);
      if (assigned.has(gStr)) continue;

      // Build coset gN
      const coset = new Set();
      for (const n of N) {
        const prod = this.multiply(g, n);
        coset.add(JSON.stringify(prod));
      }

      // Mark all coset elements as assigned
      coset.forEach((elStr) => assigned.add(elStr));

      // Convert coset back to elements
      const cosetElements = new Set(
        Array.from(coset).map((s) => JSON.parse(s))
      );
      cosets.push(cosetElements);
    }

    return cosets;
  }

  // Multiply two cosets (each represented by a Set of elements)
  // We pick representatives and multiply, then find the coset containing the product
  multiplyCosets(cosetA, cosetB, N, cosets) {
    // Pick representatives (first elements)
    const repA = cosetA.values().next().value;
    const repB = cosetB.values().next().value;

    const prod = this.multiply(repA, repB);

    // Find coset containing prod
    for (const coset of cosets) {
      for (const el of coset) {
        if (this.areEqual(el, prod)) {
          return coset;
        }
      }
    }

    throw new Error("Coset not found for product");
  }

  buildQuotientGroup(N) {
    if (!this.isNormal(N)) {
      throw new Error("Subgroup N must be normal to form quotient group.");
    }

    const cosets = this.generateCosets(N);
    const quotientElements = cosets.map((coset) => Array.from(coset)[0]); // representatives

    // Build quotient Cayley table as indices first
    const quotientCayleyTableIndices = [];
    for (let i = 0; i < quotientElements.length; i++) {
      quotientCayleyTableIndices[i] = [];
      for (let j = 0; j < quotientElements.length; j++) {
        const prodCoset = this.multiplyCosets(cosets[i], cosets[j], N, cosets);
        const index = cosets.findIndex((coset) => {
          if (coset.size !== prodCoset.size) return false;
          for (let el of coset) {
            let found = false;
            for (let pel of prodCoset) {
              if (this.areEqual(el, pel)) {
                found = true;
                break;
              }
            }
            if (!found) return false;
          }
          return true;
        });
        quotientCayleyTableIndices[i][j] = index;
      }
    }

    // Map indices back to actual quotient elements, produce 2D array
    const quotientCayleyTable = [];
    for (let i = 0; i < quotientElements.length; i++) {
      quotientCayleyTable[i] = [];
      for (let j = 0; j < quotientElements.length; j++) {
        const prodIndex = quotientCayleyTableIndices[i][j];
        quotientCayleyTable[i][j] = quotientElements[prodIndex];
      }
    }

    return new Group(quotientElements, quotientCayleyTable, `${this.name} / N`);
  }

  // Add this method to Group class
  abelianization() {
    const commutatorSubgroup = this.findCommutatorSubgroup();
    return this.buildQuotientGroup(commutatorSubgroup);
  }

  // Helper function to compare two array elements (for identity and inverse checks)
  areEqual(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((val, index) => val === b[index]);
    }
    return a === b;
  }
}

export default Group;
