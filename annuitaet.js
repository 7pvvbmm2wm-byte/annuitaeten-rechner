'use strict';

const Annuitaet = (() => {
  const fields = ['price', 'tax', 'notary', 'broker', 'equityEuro', 'equityPct', 'interest', 'repay', 'fixed'];

  function valid(p, mode, extra) {
    if (!fields.every(key => Number.isFinite(p[key]) && p[key] >= 0)) return false;
    if (!['euro', 'pct'].includes(mode) || !Number.isFinite(extra) || extra < 0) return false;
    const invalid=p.price<=0||(p.tax>100||p.notary>100||p.broker>100||p.equityPct>100||p.interest>50||p.repay>100||p.fixed<1||p.fixed>50||p.fixed%1!==0);
    return !invalid;
  }

  function calculate(p, mode, extra) {
    const costTax=p.price*p.tax/100,costNotary=p.price*p.notary/100,costBroker=p.price*p.broker/100,total=p.price+costTax+costNotary+costBroker;
    const own=mode==='euro'?p.equityEuro:total*p.equityPct/100,loan=Math.max(0,total-own),r=p.interest/1200,pay=loan*(p.interest+p.repay)/1200;
    const years=[],months=[],points=[{x:0,b:loan,i:0}];let balance=loan,interestPaid=0,fixBalance=0,fixInterest=0,done=loan===0?0:null,yp=0,yi=0,yt=0,ye=0;
    for(let m=1;m<=12*100&&balance>0.005;m++){
    const interest=balance*r,regular=Math.min(pay,balance+interest),principal=Math.max(0,regular-interest);
    balance=Math.max(0,balance-principal);interestPaid+=interest;yp+=regular;yi+=interest;yt+=principal;
    let extraPayment=0;
    if(m%12===0&&balance>0){extraPayment=Math.min(extra,balance);balance-=extraPayment;yp+=extraPayment;yt+=extraPayment;ye+=extraPayment}
    months.push({m,p:regular+extraPayment,i:interest,t:principal,e:extraPayment,b:balance});
    if(m===p.fixed*12){fixBalance=balance;fixInterest=interestPaid}
    if(m%12===0||balance<=.005){years.push({y:Math.ceil(m/12),p:yp,i:yi,t:yt,e:ye,b:balance});points.push({x:m/12,b:balance,i:interestPaid});yp=0;yi=0;yt=0;ye=0}
    if(balance<=.005){done=m;break}
    }
    if(done!==null&&done<=p.fixed*12){fixBalance=0;fixInterest=interestPaid}
    else if(done===null&&p.fixed*12>0&&years.length<p.fixed){fixBalance=balance;fixInterest=interestPaid}
    if(loan===0){fixBalance=0;fixInterest=0}
    return {costTax,costNotary,costBroker,total,own,loan,pay,years,months,points,fixBalance,fixInterest,interestPaid,done};
  }

  return {valid, calculate};
})();

if (typeof module !== 'undefined') module.exports = Annuitaet;
