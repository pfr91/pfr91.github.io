/*
 * dc-lite.js — a tiny runtime for the template syntax used by the design
 * canvas pages: {{holes}}, <sc-if>, <sc-for>, click handlers and setState.
 * The page markup lives in <template id="dc-tpl">; the component class is
 * defined by the page. DOM updates are applied with morphdom (MIT).
 */
(function () {
  "use strict";

  var BOOL_ATTRS = { controls: 1, autoplay: 1, muted: 1, playsinline: 1, loop: 1, disabled: 1, checked: 1, hidden: 1, open: 1, selected: 1, readonly: 1, required: 1 };
  var ONE = /^\s*\{\{([^}]*)\}\}\s*$/;
  var ANY = /\{\{([^}]*)\}\}/g;

  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === "true") return true;
    if (expr === "false") return false;
    if (expr === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var parts = expr.split("."), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function evalValue(str, scope) {
    var m = ONE.exec(str);
    if (m) return lookup(m[1], scope);
    return str.replace(ANY, function (_, e) { var v = lookup(e, scope); return v == null ? "" : String(v); });
  }

  function Renderer() { this.handlers = {}; this.n = 0; }

  Renderer.prototype.attrs = function (el, scope) {
    var list = Array.prototype.slice.call(el.attributes);
    for (var i = 0; i < list.length; i++) {
      var a = list[i], name = a.name, val = a.value;
      if (name.indexOf("hint-") === 0) { el.removeAttribute(name); continue; }
      if (name.indexOf("data-dc-on") === 0) {
        var type = name.slice(10), fn = evalValue(val, scope);
        el.removeAttribute(name);
        if (typeof fn === "function") {
          var id = "h" + (this.n++);
          this.handlers[id] = fn;
          el.setAttribute("data-dc-h-" + type, id);
        }
        continue;
      }
      if (val.indexOf("{{") < 0) continue;
      var v = evalValue(val, scope);
      if (BOOL_ATTRS[name]) {
        if (v && v !== "false") el.setAttribute(name, ""); else el.removeAttribute(name);
      } else if (v === undefined || v === null) {
        el.removeAttribute(name);
      } else {
        el.setAttribute(name, String(v));
      }
    }
  };

  Renderer.prototype.walk = function (parent, scope) {
    var node = parent.firstChild;
    while (node) {
      var next = node.nextSibling;
      if (node.nodeType === 3) {
        if (node.nodeValue.indexOf("{{") >= 0) node.nodeValue = node.nodeValue.replace(ANY, function (_, e) { var v = lookup(e, scope); return v == null ? "" : String(v); });
      } else if (node.nodeType === 1) {
        var tag = node.localName;
        if (tag === "sc-if") {
          var cond = evalValue(node.getAttribute("value") || "", scope);
          if (cond && cond !== "false") {
            this.walk(node, scope);
            while (node.firstChild) parent.insertBefore(node.firstChild, node);
          }
          parent.removeChild(node);
        } else if (tag === "sc-for") {
          var items = evalValue(node.getAttribute("list") || "", scope) || [];
          var as = node.getAttribute("as") || "item";
          var frag = document.createDocumentFragment();
          for (var k = 0; k < items.length; k++) {
            var s = Object.create(scope); s[as] = items[k];
            var holder = document.createElement("div");
            for (var c = node.firstChild; c; c = c.nextSibling) holder.appendChild(c.cloneNode(true));
            this.walk(holder, s);
            while (holder.firstChild) frag.appendChild(holder.firstChild);
          }
          parent.insertBefore(frag, node);
          parent.removeChild(node);
        } else {
          this.attrs(node, scope);
          if (tag !== "script" && tag !== "style") this.walk(node, scope);
        }
      }
      node = next;
    }
  };

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (partial) {
    var p = typeof partial === "function" ? partial(this.state, this.props) : partial;
    var s = {}, k;
    for (k in this.state) s[k] = this.state[k];
    for (k in p) s[k] = p[k];
    this.state = s;
    if (this.__schedule) this.__schedule();
  };
  window.DCLogic = DCLogic;

  function bind(root, handlers) {
    var els = root.querySelectorAll("[data-dc-h-click]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.__dcBound) continue;
      el.__dcBound = true;
      el.addEventListener("click", function (ev) {
        var id = this.getAttribute("data-dc-h-click"), fn = window.__dcHandlers && window.__dcHandlers[id];
        if (fn) fn.call(null, ev);
      });
    }
    window.__dcHandlers = handlers;
  }

  window.DCLite = {
    mount: function (Component, props) {
      var root = document.getElementById("dc-root");
      var tpl = document.getElementById("dc-tpl");
      var comp = new Component(props || {});
      var pending = false, first = true;

      function render() {
        pending = false;
        var vals = comp.renderVals ? comp.renderVals() : {};
        var r = new Renderer();
        var holder = document.createElement("div");
        holder.appendChild(tpl.content.cloneNode(true));
        r.walk(holder, vals);
        if (window.morphdom) {
          window.morphdom(root, holder, {
            childrenOnly: true,
            onBeforeElUpdated: function (fromEl, toEl) {
              if (fromEl.tagName === "VIDEO" && toEl.tagName === "VIDEO" && fromEl.getAttribute("src") === toEl.getAttribute("src")) return false;
              return !fromEl.isEqualNode(toEl);
            }
          });
        } else {
          root.innerHTML = "";
          while (holder.firstChild) root.appendChild(holder.firstChild);
        }
        bind(root, r.handlers);
        if (first) {
          first = false;
          if (comp.componentDidMount) comp.componentDidMount();
        }
      }
      comp.__schedule = function () {
        if (pending) return;
        pending = true;
        setTimeout(render, 0); // after the whole event has been dispatched
      };
      render();
      return comp;
    }
  };
})();
