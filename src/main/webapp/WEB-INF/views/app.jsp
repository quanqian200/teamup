<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" import="java.util.List,com.teamup.web.AppServlet.Team,com.teamup.web.AppServlet.Review" %>
<%
boolean home=false;
String tab=(String)request.getParameter("tab");
if(session.getAttribute("uid")==null || !("applications".equals(tab)||"reviews".equals(tab))) tab="teams";
boolean applications=tab.equals("applications"),reviews=tab.equals("reviews");
String title=reviews?"申请审核":applications?"我的申请":"组队大厅";
List<Team> teams=(List<Team>) request.getAttribute("teams");
List<Review> requests=(List<Review>) request.getAttribute("reviews");
%>
<%@ include file="top.jspf" %>
<% if(!applications && !reviews){ %>
<div class="tools">
<div class="view-switch" hidden>
<button aria-pressed="true" aria-label="卡片视图" title="卡片视图" data-mode="grid"><%=icon("grid")%></button>
<button aria-pressed="false" aria-label="列表视图" title="列表视图" data-mode="list"><%=icon("list")%></button>
</div>
<a class="btn" data-panel="<%=signed?"create":"login"%>" href="<%=createPanel%>"><%=icon("plus")%>创建队伍</a></div>
<% } else { %>
<a class="back" href="app">去组队大厅 <%=icon("arrow")%></a>
<% } %>
</div>
<% if(signed){ %>
<div class="scopes" hidden>
<% String[] scopes = applications||reviews ? new String[]{"全部","待审核","已同意","已拒绝"} : new String[]{"全部队伍","我创建的","我加入的"};
for(int i=0;i<scopes.length;i++){ %>
<button data-scope="<%=i==0?"":scopes[i]%>" aria-pressed="<%=i==0%>"><%=scopes[i]%></button>
<% } %>
</div>
<% } %>
<div class="rows">
<% boolean any=false;
if(reviews){
 for(Review review:requests){
 any=true;
%>
<article class="item row" data-state="<%=h(review.status())%>">
<div class="avatar"><svg aria-hidden="true"><use href="assets/mascots.svg#buddy<%=review.id()%5+1%>"/></svg></div>
<div class="info"><h3><%=h(review.applicant())%></h3><p>申请加入「<%=h(review.team())%>」</p></div>
<% if("待审核".equals(review.status())){ %>
<form method="post" action="app" class="actions">
<input type="hidden" name="csrf" value="<%=csrf%>">
<input type="hidden" name="id" value="<%=review.id()%>">
<button name="action" value="reject" class="btn secondary">拒绝</button>
<button name="action" value="approve" class="btn">同意</button>
</form>
<% } else { %>
<span class="status" data-status="<%=h(review.status())%>"><%=h(review.status())%></span>
<% } %>
</article>
<% }
} else {
 for(Team t:teams){
 if(applications && t.status()==null) continue;
 String text=t.name()+" "+t.competition()+" "+t.owner();
 boolean visible=applications || text.toLowerCase(java.util.Locale.ROOT).contains(q.trim().toLowerCase(java.util.Locale.ROOT));
 if(visible) any=true;
%>
<article class="item row team type<%=(t.id()-1)%5+1%>" data-text="<%=h(text)%>"
  data-state="<%=applications?h(t.status()):t.mine()?"我创建的":"已同意".equals(t.status())?"我加入的":""%>" <%=visible?"":"hidden"%>>
  <div class="avatar"><svg aria-hidden="true"><use href="assets/mascots.svg#buddy<%=(t.id()-1)%5+1%>"/></svg></div>
  <div class="info">
    <h3><%=h(t.name())%></h3>
    <div class="facts"><%=icon("cup")%><span><%=h(t.competition())%></span></div>
  </div>
  <span class="size" title="队长及已通过审核的成员"><%=icon("team")%><%=t.members()%> 人</span>
  <div class="description">
    <p><%=h(t.description())%></p>
    <button hidden class="expand" type="button" aria-expanded="false">展开详情</button>
  </div>
  <div class="team-foot"><div class="captain"><%=icon("user")%><span>队长 · <%=h(t.owner())%></span></div>
<% if(t.mine()){ %><span class="status">我是队长</span>
<% } else if(t.status()!=null){ %><span class="status" data-status="<%=h(t.status())%>"><%=h(t.status())%></span>
<% } else if(signed){ %>
<form method="post" action="app">
<input type="hidden" name="csrf" value="<%=csrf%>">
<input type="hidden" name="id" value="<%=t.id()%>">
<button name="action" value="apply" class="btn secondary">申请加入 <%=icon("arrow")%></button>
</form>
<% } else { %>
<a class="btn secondary" href="<%=openPanel%>login" data-panel="login">登录后申请 <%=icon("arrow")%></a>
<% } %>
</div>
</article>
<% }} %>
</div>
<div class="empty" <%=any?"hidden":""%>>
<%=icon("team")%>
<h3><%=reviews?"暂时没有收到入队申请":applications?"你还没有申请加入队伍":teams.isEmpty()?"还没有队伍，来创建第一支吧":"没有找到相关队伍"%></h3>
<% if(teams.isEmpty()&&!reviews&&!applications){ %>
<a data-panel="<%=signed?"create":"login"%>" href="<%=createPanel%>">创建队伍</a>
<% } else { %><a href="app">浏览全部队伍</a><% } %>
</div>
<%@ include file="end.jspf" %>
