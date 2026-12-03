
// ABOUT
// the problem, persona, and data source stay at the bottom of the landing page

// static information about the project, so no state or useEffect is needed
function About() {
  return (
    <section className="card about">
      <h2>About This App</h2>

      {/* PROBLEM STATEMENT AND TARGET AUDIENCE */}
      <p><strong>Who is this for:</strong> College students with limited budgets who want to track small purchases and see how much money they have left. College students often lose track of small daily purchases, which can make it difficult to stay within their monthly budget.</p>

      {/* USER PERSONA */}
      <p><strong>Student persona:</strong> John is a 19-year-old New College student with dining dollars and a part-time paycheck. He buys coffee and snacks between classes and wants an easy way to track those expenses.</p>

      {/* DATA SOURCE AND LIMITATIONS */}
      <p><strong>Data:</strong> The optional search uses a local JSON catalog of recorded grocery-product prices. It is not a live grocery price list. Students can enter any purchase themselves and should use the amount they actually paid.</p>
    </section>
  )
}

export default About
