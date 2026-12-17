export function example(partial=false) {
  const graph = new Map()
  function add(id,title,owner,needs=[]) {
    const key='SHIP-'+id
    graph.set(key,{key,title,owner,needs:needs.map(n=>'SHIP-'+n)})
  }
  add(100,'Launch the mobile checkout','Priya',[21,22,23,24,25])
  add(21,'Enable guest orders','Cleo',[8])
  add(22,'Review tax totals','Mina',[8])
  add(23,'Test split payments','Rey',[8])
  add(24,'Verify digital receipts','May',[8])
  add(25,'Update help center','Ada',partial?[26,99]:[26])
  add(26,'Approve copy','Theo',partial?[25]:[])
  add(8,'Publish the checkout schema','Dev')
  return {root:'SHIP-100',graph}
}
