export function UsageFooter() {
  return (
    <footer className="footer">
      <div className="usage">
        <span className="usage-text">3 / 5 requests today</span>
        <div className="usage-bar">
          <div className="usage-fill" style={{ width: '60%' }}></div>
        </div>
      </div>
      <button className="upgrade-btn">
        ⚡ Upgrade to Pro
      </button>
    </footer>
  );
}
