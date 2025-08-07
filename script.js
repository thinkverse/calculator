(() => {
  const el = (sel, root = document) => root.querySelector(sel);
  const els = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const calc = el('[data-calc]');
  const display = el('[data-display]');

  const state = {
    a: '0',
    b: null,
    op: null,
    overwrite: true,
  };

  const format = (val) => {
    if (!isFinite(val)) return 'Error';
    const [i, d = ''] = String(val).split('.');
    const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return d ? `${int}.${d}` : int;
  };

  const update = () => {
    const cur = state.op && !state.overwrite ? state.b ?? state.a : state.a;
    display.textContent = format(cur);
  };

  const inputDigit = (d) => {
    if (state.overwrite) {
      state.a = d === '0' ? '0' : d;
      state.overwrite = false;
    } else {
      const target = state.op ? 'b' : 'a';
      state[target] = (state[target] === '0' && d !== '.') ? d : (state[target] ?? '') + d;
    }
    update();
  };

  const inputDecimal = () => {
    const target = state.op ? 'b' : 'a';
    const v = state[target] ?? '0';
    if (!v.includes('.')) {
      state[target] = v + '.';
      state.overwrite = false;
      update();
    }
  };

  const setOp = (op) => {
    if (state.op && state.b != null) {
      equals();
    }
    state.op = op;
    state.overwrite = false;
  };

  const clearAll = () => {
    state.a = '0';
    state.b = null;
    state.op = null;
    state.overwrite = true;
    update();
  };

  const del = () => {
    const target = state.op ? 'b' : 'a';
    const v = state[target] ?? '0';
    if (state.overwrite || v.length <= 1) {
      state[target] = '0';
      state.overwrite = true;
    } else {
      state[target] = v.slice(0, -1);
    }
    update();
  };

  const toggleSign = () => {
    const target = state.op ? 'b' : 'a';
    const v = state[target] ?? '0';
    if (v === '0') return;
    state[target] = v.startsWith('-') ? v.slice(1) : '-' + v;
    update();
  };

  const percent = () => {
    const target = state.op ? 'b' : 'a';
    const v = parseFloat(state[target] ?? '0');
    state[target] = String(v / 100);
    update();
  };

  const compute = (a, op, b) => {
    const x = parseFloat(a);
    const y = parseFloat(b);
    switch (op) {
      case '+': return x + y;
      case '-': return x - y;
      case '*': return x * y;
      case '/': return y === 0 ? NaN : x / y;
      default: return x;
    }
  };

  const equals = () => {
    if (!state.op || state.b == null) return;
    const res = compute(state.a, state.op, state.b);
    state.a = String(res);
    state.b = null;
    state.op = null;
    state.overwrite = true;
    update();
  };

  calc.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.digit) return inputDigit(btn.dataset.digit);
    if (btn.dataset.op) return setOp(btn.dataset.op);
    const action = btn.dataset.action;
    if (action === 'decimal') return inputDecimal();
    if (action === 'clear') return clearAll();
    if (action === 'equals') return equals();
    if (action === 'sign') return toggleSign();
    if (action === 'percent') return percent();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (/^[0-9]$/.test(k)) return inputDigit(k);
    if (k === '.') return inputDecimal();
    if (k === 'Backspace') return del();
    if (k === 'Enter' || k === '=') return equals();
    if (k === '+') return setOp('+');
    if (k === '-') return setOp('-');
    if (k === '*') return setOp('*');
    if (k === '/') return setOp('/');
    if (k.toLowerCase() === 'c') return clearAll();
    if (k === '%') return percent();
  });

  update();
})();

